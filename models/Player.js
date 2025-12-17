const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema({
  playerId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  region: {
    type: String,
    required: true,
    default: "global",
    enum: ["global", "east", "west", "south", "north"],
  },
});

module.exports = mongoose.model("Player", playerSchema);
