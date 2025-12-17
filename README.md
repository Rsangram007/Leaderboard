# Real-Time Leaderboard Service

A real-time leaderboard system built with Node.js, Express, MongoDB, and Socket.IO. This service provides live updates of player rankings based on scores, with support for multiple game modes and regions.

## Features

- Real-time leaderboard updates using WebSocket connections
- Support for multiple game modes (Test, ODI, T20)
- Regional leaderboards (Global, East, West, South, North)
- Player search functionality
- Automatic daily score reset with 30-day data retention
- RESTful API for leaderboard data

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Real-time Communication**: Socket.IO
- **Frontend**: HTML, CSS, JavaScript

## Prerequisites

- Node.js (v14 or higher)
- MongoDB database (local or cloud instance)
- npm or yarn package manager

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd leaderboard-service
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:
   Create a `.env` file in the root directory with the following variables:

```env
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
PORT=5000
```

4. Start the server:

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on port 3000 by default.

## Project Structure

```
leaderboard-service/
├── config/
│   └── db.js                 # Database configuration
├── models/
│   ├── Player.js             # Player schema
│   └── DailyScore.js         # Daily score schema
├── routes/
│   └── leaderboardRoutes.js  # REST API routes
├── services/
│   ├── leaderboardService.js # Business logic
│   └── changeStreamService.js# MongoDB change streams
├── sockets/
│   └── socketHandler.js      # Socket.IO event handlers
├── utils/
│   └── helpers.js            # Utility functions
├── public/
│   └── index.html            # Frontend demo interface
├── server.js                 # Main server file
└── .env                      # Environment variables
```

## API Endpoints

### Get Leaderboard Data

```
GET /leaderboard
```

Query Parameters:

- `gameMode` (required): Game mode (test, odi, t20)
- `region` (optional): Region filter (global, east, west, south, north)
- `search` (optional): Search term for player name or ID
- `n` (optional): Number of players to return (default: 100)

Example:

```bash
curl "http://localhost:3000/leaderboard?gameMode=odi&region=global&n=10"
```

## Socket.IO Events

### Client to Server

1. **Player Connection**

   - Event: `connection` with query parameters:
     - `playerId` (required): Unique player identifier
     - `name` (optional): Player name
     - `region` (optional): Player region

2. **Subscribe to Leaderboard**

   - Event: `subscribeLeaderboard`
   - Data: `{ gameMode, region }`

3. **Search Leaderboard**

   - Event: `searchLeaderboard`
   - Data: `{ gameMode, region, search }`

4. **Update Score**
   - Event: `updateScore`
   - Data: `{ gameMode, score }`

### Server to Client

1. **Player Ready**

   - Event: `playerReady`
   - Data: `{ playerId }`

2. **Leaderboard Update**
   - Event: `leaderboardUpdate`
   - Data: `{ gameMode, region, list }`

## Data Models

### Player

```javascript
{
  playerId: String,  // Unique identifier
  name: String,      // Player name
  region: String     // Player region (global, east, west, south, north)
}
```

### DailyScore

```javascript
{
  playerId: String,  // Reference to player
  gameMode: String,  // Game mode (test, odi, t20)
  date: Date,        // Date of score
  region: String,    // Player region
  score: Number      // Player score
}
```

## How It Works

1. Players connect to the service via Socket.IO with their ID and other details
2. Players can update their scores for different game modes
3. Scores are stored in MongoDB with daily partitioning
4. MongoDB Change Streams monitor for score updates
5. When a score changes, the leaderboard is automatically recalculated and broadcasted to subscribed clients
6. Clients can subscribe to specific game modes and regions
7. Clients can also search for specific players in the leaderboard

## Frontend Demo

The project includes a simple frontend demo at `public/index.html` that demonstrates:

- Player connection and reconnection
- Score updates
- Leaderboard subscription by game mode and region
- Player search functionality
- Real-time leaderboard updates

To use the demo:

1. Start the server
2. Open `http://localhost:3000` in your browser
3. Connect as a player using the controls
4. Update scores to see real-time leaderboard changes

## Data Retention

Scores are automatically deleted after 30 days using MongoDB's TTL (Time To Live) indexes.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
