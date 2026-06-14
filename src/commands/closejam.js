const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require("discord.js");

const { loadJam, saveJam } = require("../jams/jamStore");
const { syncJamAnnouncement } = require("../jams/jamActions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("closejam")
    .setDescription("Close submissions for the active game jam.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const jam = loadJam();

    if (!jam.active) {
      return interaction.reply({
        content: "There is no active jam.",
        ephemeral: true,
      });
    }

    jam.active = false;
    jam.status = "submissions_closed";
    jam.closedAt = new Date().toISOString();

    saveJam(jam);

    await syncJamAnnouncement(interaction.client, jam);

    await interaction.reply({
      content: "🛴 Game jam closed.",
      ephemeral: true,
    });
  },
};