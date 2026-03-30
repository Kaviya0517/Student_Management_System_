const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({
    theme: { type: String, default: "light" }
});

module.exports = mongoose.model("Settings", settingsSchema);