const {
  getTopPlayers,
  searchPlayers,
} = require("../services/leaderboardService");

module.exports = (app) => {
  app.get("/leaderboard", async (req, res) => {
    const { gameMode, region, search, n = 100 } = req.query;
    if (!gameMode) return res.status(400).json({ error: "gameMode required" });

    const regionFilter = region || null;
    const limit = parseInt(n);

    let list;
    if (search) {
      list = await searchPlayers(gameMode, regionFilter, search, limit);
    } else {
      list = await getTopPlayers(gameMode, regionFilter, limit);
    }

    res.json({
      gameMode,
      region: regionFilter,
      search: search || null,
      list,
    });
  });
};
