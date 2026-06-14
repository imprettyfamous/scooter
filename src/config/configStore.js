const fs = require("fs");
const path = require("path");

const CONFIG_PATH = path.join(__dirname, "../../data/config.json");

function loadConfig() {
  const defaultConfig = {
    scoutsRoleId: "1514447771422298192",
  };

  if (!fs.existsSync(CONFIG_PATH)) {
    saveConfig(defaultConfig);
    return defaultConfig;
  }

  const raw = fs.readFileSync(CONFIG_PATH, "utf8").trim();

  if (!raw) {
    saveConfig(defaultConfig);
    return defaultConfig;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error("Config file is invalid. Resetting to default config.");
    saveConfig(defaultConfig);
    return defaultConfig;
  }
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

module.exports = {
  loadConfig,
  saveConfig,
};