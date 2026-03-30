const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// 🔥 ROUTES IMPORT
const settingsRoutes = require("./routes/settingsRoutes");
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");

// ✅ CREATE APP FIRST
const app = express();


// =======================
// 🔥 MIDDLEWARE
// =======================
app.use(cors());
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));


// =======================
// ✅ ROUTES (ORDER MATTERS)
// =======================

// Settings route (for dark mode)
app.use("/api/settings", settingsRoutes);

// Other routes
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);


// =======================
// ✅ ROOT TEST
// =======================
app.get("/", (req, res) => {
    res.send("🚀 Server is running");
});


// =======================
// ❌ GLOBAL ERROR HANDLER
// =======================
app.use((err, req, res, next) => {
    console.error("🔥 Server Error:", err.stack);
    res.status(500).json({ error: "Something went wrong!" });
});


// =======================
// ✅ MONGODB CONNECTION
// =======================
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
    .then(() => console.log("✅ MongoDB connected successfully"))
    .catch(err => console.error("❌ MongoDB connection error:", err));

// =======================
// 🚀 START SERVER
// =======================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});