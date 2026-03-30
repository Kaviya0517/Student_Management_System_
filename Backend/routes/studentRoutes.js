const express = require("express");
const router = express.Router();
const Student = require("../models/student");

// 🔥 IMPORTS
const multer = require("multer");
const XLSX = require("xlsx");

// 🔥 MULTER CONFIG
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });


// =======================
// 🔐 SIGNUP (FIXED ✅)
// =======================
router.post("/signup", async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();
        res.json({ success: true, message: "Signup successful" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// =======================
// 🔐 LOGIN (NEW ✅)
// =======================
router.post("/login", async (req, res) => {
    try {
        const { rollNumber, email } = req.body;

        const student = await Student.findOne({
            $or: [
                { rollNumber: rollNumber },
                { email: email }
            ]
        });

        if (!student) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        res.json({
            success: true,
            message: "Login successful",
            student
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
});
// =======================
// 📊 DASHBOARD DATA
// =======================
router.get("/dashboard-data", async (req, res) => {
    try {
        const students = await Student.find();

        let total = students.length;

        let sumMarks = { math: 0, physics: 0, chemistry: 0, cs: 0 };

        let maxDays = Math.max(...students.map(s => s.attendance?.length || 0), 0);
        let attendanceArray = Array(maxDays).fill(0);

        students.forEach(student => {
            sumMarks.math += student.marks?.math || 0;
            sumMarks.physics += student.marks?.physics || 0;
            sumMarks.chemistry += student.marks?.chemistry || 0;
            sumMarks.cs += student.marks?.cs || 0;

            (student.attendance || []).forEach((val, i) => {
                attendanceArray[i] += val;
            });
        });

        let avgMarks = {
            math: total ? sumMarks.math / total : 0,
            physics: total ? sumMarks.physics / total : 0,
            chemistry: total ? sumMarks.chemistry / total : 0,
            cs: total ? sumMarks.cs / total : 0
        };

        let avgAttendance = attendanceArray.map(val => total ? val / total : 0);

        res.json({
            totalStudents: total,
            avgMarks,
            avgAttendance
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


// =======================
// ➕ ADD STUDENT
// =======================
router.post("/add", async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();
        res.json({ success: true, message: "Student added successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
});


// =======================
// 🔍 SEARCH STUDENT
// =======================
router.get("/search", async (req, res) => {
    try {
        const { query } = req.query;

        const student = await Student.findOne({
            $or: [
                { name: { $regex: query, $options: "i" } },
                { rollNumber: query?.toString() }
            ]
        });

        if (!student) {
            return res.status(404).json({ error: "Student not found" });
        }

        res.json(student);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Search failed" });
    }
});


// =======================
// 📋 GET ALL STUDENTS
// =======================
router.get("/", async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch students" });
    }
});


// =======================
// 📥 IMPORT FROM EXCEL (SAFE VERSION ✅)
// =======================
router.post("/import", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(sheet);

        if (!data.length) {
            return res.status(400).json({ message: "Excel is empty" });
        }

        const get = (row, key) => row[key] || row[key?.trim()] || "";

        const normalizedData = data.map(row => ({
            name: get(row, "NAME"),
            rollNumber: get(row, "Roll number"),
            email: get(row, "EMAIL"),
            mobile: get(row, "MOBILE NO"),
            dept: get(row, "DEPT"),
            phyMark: Number(get(row, "Phy Mark") || 0),
            cheMark: Number(get(row, "CHE Mark") || 0),
            mathsMark: Number(get(row, "Maths Marks") || 0),
            bioMark: Number(get(row, "BIO/CSE Marks") || 0),
            income: Number(get(row, "INCOME") || 0),

            marks: {
                physics: Number(get(row, "Phy Mark") || 0),
                chemistry: Number(get(row, "CHE Mark") || 0),
                math: Number(get(row, "Maths Marks") || 0),
                cs: Number(get(row, "BIO/CSE Marks") || 0)
            }
        }));

        await Student.deleteMany({});
        await Student.insertMany(normalizedData);

        res.json({ message: `✅ ${normalizedData.length} students imported successfully` });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
});


// =======================
// GET BY ID
// =======================
router.get("/:id", async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ error: "Student not found" });
        }

        res.json(student);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch student" });
    }
});


// =======================
// UPDATE
// =======================
router.put("/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json({ message: "Student updated successfully", student });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Update failed" });
    }
});


// =======================
// DELETE
// =======================
router.delete("/:id", async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.json({ message: "Student deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Delete failed" });
    }
});

module.exports = router;