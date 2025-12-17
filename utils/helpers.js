function getCurrentDate() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function getRoomName(gameMode, tag = "global") {
  return `lb:${gameMode}:${tag}`;
}

module.exports = { getCurrentDate, getRoomName };
