const express = require("express");
const router = express.Router();
const User = require("../models/user");

// =======================
// ✅ SIGNUP
// =======================
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.json({ message: "User already exists" });
        }

        const newUser = new User({
            name,
            email,
            password
        });

        await newUser.save();

        res.json({ success: true, message: "User registered successfully" });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// =======================
// ✅ LOGIN (UPDATED)
// =======================
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        if (user.password !== password) {
            return res.json({ success: false, message: "Invalid password" });
        }

        // ✅ SEND USER DATA (IMPORTANT)
        res.json({
            success: true,
            message: "Login successful",
            user: {
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;