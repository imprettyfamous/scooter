const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require("discord.js");

const fs = require("fs");
const path = require("path");

const THEMES_PATH = path.join(
  __dirname,
  "../../data/jamThemes.json"
);

module.exports = {
  data: new SlashCommandBuilder()
    .setName("viewjamthemes")
    .setDescription(
      "View Scooter's game jam theme library."
    )
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    ),

  async execute(interaction) {

    if (!fs.existsSync(THEMES_PATH)) {
      return interaction.reply({
        content: "No theme library found.",
        ephemeral: true,
      });
    }

    const themes = JSON.parse(
      fs.readFileSync(THEMES_PATH, "utf8")
    );

    if (!themes.length) {
      return interaction.reply({
        content:
          "Scooter's theme library is empty.",
        ephemeral: true,
      });
    }

    let output =
      `🎮 Scooter Theme Library\n\n`;

    themes.forEach((theme, index) => {
      output += `${index + 1}. ${theme}\n`;
    });

    output += `\nTotal Themes: ${themes.length}`;

    await interaction.reply({
      content: output,
      ephemeral: true,
    });
  },
};