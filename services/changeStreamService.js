const DailyScore = require("../models/DailyScore");
const { getCurrentDate } = require("../utils/helpers");
const { broadcastLeaderboard } = require("./leaderboardService");

module.exports = (io) => {
  const changeStream = DailyScore.watch([], { fullDocument: "updateLookup" });

  changeStream.on("change", async (change) => {
    if (["insert", "update", "replace"].includes(change.operationType)) {
      const doc = change.fullDocument;
      if (doc && doc.date.getTime() === getCurrentDate().getTime()) {
        // Validate gameMode
        const validGameModes = ["test", "odi", "t20"];
        if (!validGameModes.includes(doc.gameMode)) return;

        // Validate region
        const validRegions = ["global", "east", "west", "south", "north"];
        if (doc.region && !validRegions.includes(doc.region)) {
          doc.region = "global"; // Default to global if invalid
        }

        // Always update global
        await broadcastLeaderboard(io, doc.gameMode, null);

        // Update regional only if player has a real region
        if (doc.region && doc.region !== "global") {
          await broadcastLeaderboard(io, doc.gameMode, doc.region);
        }
      }
    }
  });
};
