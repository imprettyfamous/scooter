const fs = require("fs");
const path = require("path");

const THEMES_PATH = path.join(__dirname, "../../data/jamThemes.json");

function pickAndRemoveTheme() {
  const themes = JSON.parse(fs.readFileSync(THEMES_PATH, "utf8"));

  if (!Array.isArray(themes) || themes.length === 0) {
    return null;
  }

  const index = Math.floor(Math.random() * themes.length);
  const theme = themes[index];

  themes.splice(index, 1);

  fs.writeFileSync(THEMES_PATH, JSON.stringify(themes, null, 2));

  return theme;
}

module.exports = {
  pickAndRemoveTheme,
};