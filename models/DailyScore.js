const mongoose = require("mongoose");

const dailyScoreSchema = new mongoose.Schema(
  {
    playerId: { type: String, required: true },
    gameMode: {
      type: String,
      required: true,
      enum: ["test", "odi", "t20"],
    },
    date: { type: Date, required: true },
    region: {
      type: String,
      required: true,
      enum: ["global", "east", "west", "south", "north"],
    },
    score: { type: Number, required: true },
  },
  { timestamps: true }
);

dailyScoreSchema.index({ playerId: 1, gameMode: 1, date: 1 }, { unique: true });
dailyScoreSchema.index({ date: 1, gameMode: 1, score: -1 });
dailyScoreSchema.index({ date: 1, gameMode: 1, region: 1, score: -1 });
dailyScoreSchema.index(
  { date: 1 },
  { expireAfterSeconds: 2592000 } // 30 days TTL
);

module.exports = mongoose.model("DailyScore", dailyScoreSchema);
