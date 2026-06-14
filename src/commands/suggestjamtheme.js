const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require("discord.js");

const fs = require("fs");
const path = require("path");
const { loadConfig } = require("../config/configStore");
const emojis = require("../config/emojis");

const THEMES_PATH = path.join(__dirname, "../../data/jamThemes.json");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("suggestjamtheme")
    .setDescription("Add a theme to Scooter's game jam theme library.")
    .addStringOption(option =>
      option
        .setName("theme")
        .setDescription("Theme to add.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const config = loadConfig();

    const isAdmin = interaction.member.permissions.has(
      PermissionFlagsBits.Administrator
    );

    const isScout = interaction.member.roles.cache.has(config.scoutsRoleId);

    if (!isAdmin && !isScout) {
      return interaction.reply({
        content: `${emojis.warning} You need to be a Scout to suggest jam themes.`,
        ephemeral: true,
      });
    }

    const theme = interaction.options.getString("theme").trim();

    if (!theme) {
      return interaction.reply({
        content: `${emojis.warning} Theme cannot be blank.`,
        ephemeral: true,
      });
    }

    let themes = [];

    if (fs.existsSync(THEMES_PATH)) {
      themes = JSON.parse(fs.readFileSync(THEMES_PATH, "utf8"));
    }

    const alreadyExists = themes.some(
      existing => existing.toLowerCase() === theme.toLowerCase()
    );

    if (alreadyExists) {
      return interaction.reply({
        content: `${emojis.warning} That theme is already in Scooter's library.`,
        ephemeral: true,
      });
    }

    themes.push(theme);
    fs.writeFileSync(THEMES_PATH, JSON.stringify(themes, null, 2));

    await interaction.reply({
      content: `${emojis.success} Added **${theme}** to Scooter's theme library.`,
      ephemeral: true,
    });
  },
};