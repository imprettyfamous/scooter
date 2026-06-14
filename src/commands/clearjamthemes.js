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
    .setName("clearjamthemes")
    .setDescription(
        "Delete all jam themes."
    )
    .setDefaultMemberPermissions(
        PermissionFlagsBits.Administrator
    )
    .addStringOption(option =>
        option
        .setName("confirm")
        .setDescription('Type "YES" to confirm.')
        .setRequired(true)
    ),

  async execute(interaction) {
    const confirm =
    interaction.options.getString("confirm");

    if (confirm !== "YES") {
    return interaction.reply({
        content:
        '❌ Theme library not cleared. Type exactly "YES" to confirm.',
        ephemeral: true,
    });
    }
    
    fs.writeFileSync(
      THEMES_PATH,
      JSON.stringify([], null, 2)
    );

    await interaction.reply({
      content:
        "🛴 Scooter's theme library has been cleared.",
      ephemeral: true,
    });
  },
};