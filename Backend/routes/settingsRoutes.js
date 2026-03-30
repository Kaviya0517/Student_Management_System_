const express = require("express");
const router = express.Router();
const Settings = require("../models/settings");

// ✅ GET SETTINGS
router.get("/", async (req, res) => {
    try {
        let settings = await Settings.findOne();

        if (!settings) {
            settings = await Settings.create({ theme: "light" });
        }

        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: "Settings route not found" });
    }
});

// ✅ UPDATE SETTINGS
router.put("/", async (req, res) => {
    try {
        let settings = await Settings.findOne();

        if (!settings) {
            settings = new Settings(req.body);
        } else {
            Object.assign(settings, req.body);
        }

        await settings.save();

        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: "Failed to update settings" });
    }
});

module.exports = router;