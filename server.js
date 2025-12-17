require("dotenv").config();
const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, "public")));

const connectDB = require("./config/db");
connectDB();

const setupChangeStream = require("./services/changeStreamService");
setupChangeStream(io);

require("./sockets/socketHandler")(io);
require("./routes/leaderboardRoutes")(app);

// Fallback to serve index.html for any unmatched routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

server.listen(3000, () => {
  console.log("Leaderboard service running on port 3000");
});
 