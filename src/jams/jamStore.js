const fs = require("fs");
const path = require("path");

const JAM_PATH = path.join(__dirname, "../../data/activeJam.json");

function loadJam() {
  if (!fs.existsSync(JAM_PATH)) {
    return { active: false };
  }

  const raw = fs.readFileSync(JAM_PATH, "utf8");
  return JSON.parse(raw);
}

function saveJam(jam) {
  fs.writeFileSync(JAM_PATH, JSON.stringify(jam, null, 2));
}

module.exports = {
  loadJam,
  saveJam,
};