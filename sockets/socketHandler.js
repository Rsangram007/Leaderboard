const Player = require("../models/Player");
const DailyScore = require("../models/DailyScore");
const { getCurrentDate, getRoomName } = require("../utils/helpers");
const {
  getTopPlayers,
  searchPlayers,
} = require("../services/leaderboardService");
module.exports = (io) => {
  io.on("connection", (socket) => {
    const playerId = socket.handshake.query.playerId;
    const name = socket.handshake.query.name || "Player";
    let region = socket.handshake.query.region || "global";

    // Validate region
    const validRegions = ["global", "east", "west", "south", "north"];
    if (!validRegions.includes(region)) {
      region = "global"; // Default to global if invalid
    }

    if (playerId) {
      Player.findOneAndUpdate(
        { playerId },
        { playerId, name, region },
        { upsert: true, new: true }
      ).then((player) => {
        socket.data.player = player;
        // Emit player ready event
        socket.emit("playerReady", { playerId: player.playerId });
      });
    }

    socket.on("subscribeLeaderboard", async (data = {}) => {
      const { gameMode, region } = data;

      // Validate gameMode
      const validGameModes = ["test", "odi", "t20"];
      if (!gameMode || !validGameModes.includes(gameMode)) return;

      // Validate region
      const validRegions = ["global", "east", "west", "south", "north"];
      let regionFilter = region || null;
      if (regionFilter && !validRegions.includes(regionFilter)) {
        regionFilter = null; // Default to global if invalid
      }

      const roomTag = regionFilter || "global";
      const room = getRoomName(gameMode, roomTag);
      socket.join(room);

      const list = await getTopPlayers(gameMode, regionFilter);
      socket.emit("leaderboardUpdate", {
        gameMode,
        region: regionFilter,
        list,
      });
    });

    socket.on("searchLeaderboard", async (data = {}) => {
      const { gameMode, region, search } = data;

      // Validate gameMode
      const validGameModes = ["test", "odi", "t20"];
      if (!gameMode || !validGameModes.includes(gameMode)) return;

      // Validate region
      const validRegions = ["global", "east", "west", "south", "north"];
      let regionFilter = region || null;
      if (regionFilter && !validRegions.includes(regionFilter)) {
        regionFilter = null; // Default to global if invalid
      }

      const roomTag = regionFilter || "global";
      const room = getRoomName(gameMode, roomTag);

      // Only send to this specific socket, not the whole room
      const list = await searchPlayers(gameMode, regionFilter, search);
      socket.emit("leaderboardUpdate", {
        gameMode,
        region: regionFilter,
        search: search || null,
        list,
      });
    });
    socket.on("updateScore", async (data = {}) => {
      if (!socket.data.player) return;

      const { gameMode, score } = data;
      // Validate gameMode
      const validGameModes = ["test", "odi", "t20"];
      if (
        !validGameModes.includes(gameMode) ||
        typeof score !== "number" ||
        score < 0
      )
        return;

      const player = socket.data.player;
      // Validate player region
      const validRegions = ["global", "east", "west", "south", "north"];
      if (!validRegions.includes(player.region)) {
        player.region = "global"; // Default to global if invalid
      }

      const date = getCurrentDate();

      await DailyScore.findOneAndUpdate(
        { playerId: player.playerId, gameMode, date },
        { $max: { score: score }, $set: { region: player.region } },
        { upsert: true, new: true }
      );

      // Change stream will handle broadcast
    });
  });
};
