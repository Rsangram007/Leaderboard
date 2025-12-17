const Player = require("../models/Player");
const DailyScore = require("../models/DailyScore");
const { getCurrentDate } = require("../utils/helpers");

async function getTopPlayers(gameMode, regionFilter = null, n = 100) {
  // Validate gameMode
  const validGameModes = ["test", "odi", "t20"];
  if (!validGameModes.includes(gameMode)) return [];

  // Validate region
  const validRegions = ["global", "east", "west", "south", "north"];
  if (regionFilter && !validRegions.includes(regionFilter)) {
    regionFilter = null; // Default to global if invalid
  }

  const query = { date: getCurrentDate(), gameMode };
  if (regionFilter) query.region = regionFilter;

  const topScores = await DailyScore.find(query)
    .sort({ score: -1 })
    .limit(n)
    .lean();

  const playerIds = topScores.map((s) => s.playerId);
  const players = await Player.find({ playerId: { $in: playerIds } }).lean();

  const playerMap = players.reduce((map, p) => {
    map[p.playerId] = p;
    return map;
  }, {});

  return topScores.map((s, i) => ({
    rank: i + 1,
    playerId: s.playerId,
    name: playerMap[s.playerId]?.name || "Unknown",
    region: s.region,
    score: s.score,
  }));
}

async function searchPlayers(
  gameMode,
  regionFilter = null,
  searchTerm = "",
  n = 100
) {
  // Validate gameMode
  const validGameModes = ["test", "odi", "t20"];
  if (!validGameModes.includes(gameMode)) return [];

  // Validate region
  const validRegions = ["global", "east", "west", "south", "north"];
  if (regionFilter && !validRegions.includes(regionFilter)) {
    regionFilter = null; // Default to global if invalid
  }

  // First get the top players
  let players = await getTopPlayers(gameMode, regionFilter, n);

  // If there's a search term, filter the players
  if (searchTerm) {
    players = players.filter(
      (player) =>
        player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        player.playerId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  return players;
}
async function broadcastLeaderboard(io, gameMode, regionFilter = null) {
  // Validate gameMode
  const validGameModes = ["test", "odi", "t20"];
  if (!validGameModes.includes(gameMode)) return;

  // Validate region
  const validRegions = ["global", "east", "west", "south", "north"];
  if (regionFilter && !validRegions.includes(regionFilter)) {
    regionFilter = null; // Default to global if invalid
  }

  const roomTag = regionFilter || "global";
  const room = require("../utils/helpers").getRoomName(gameMode, roomTag);
  const list = await getTopPlayers(gameMode, regionFilter);

  io.to(room).emit("leaderboardUpdate", {
    gameMode,
    region: regionFilter,
    list,
  });
}

module.exports = { getTopPlayers, broadcastLeaderboard, searchPlayers };
