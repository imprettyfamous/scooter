const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require("discord.js");

const { loadJam, saveJam } = require("../jams/jamStore");
const { syncJamAnnouncement } = require("../jams/jamActions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("editjam")
    .setDescription("Edit the active game jam.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(option =>
      option
        .setName("field")
        .setDescription("Which jam field to edit.")
        .setRequired(true)
        .addChoices(
          { name: "Theme", value: "theme" },
          { name: "Deadline", value: "deadline" },
          { name: "Prize Pool", value: "prizepool" },
          { name: "GIF", value: "gif" }
        )
    )
    .addStringOption(option =>
      option
        .setName("value")
        .setDescription("The new value.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const field = interaction.options.getString("field");
    const value = interaction.options.getString("value");

    const jam = loadJam();

    if (!jam.active) {
      return interaction.reply({
        content: "No active jam.",
        ephemeral: true,
      });
    }

    if (field === "theme") {
      jam.theme = value;
    }

    if (field === "deadline") {
      const parsedDeadline = new Date(value);

      if (Number.isNaN(parsedDeadline.getTime())) {
        return interaction.reply({
          content: "Invalid deadline. Use ISO format like `2026-06-17T23:59:00-07:00`.",
          ephemeral: true,
        });
      }

      jam.submissionsCloseAt = value;
    }

    if (field === "prizepool") {
      const amount = Number(value);

      if (!Number.isFinite(amount) || amount < 0) {
        return interaction.reply({
          content: "Prize pool must be a number 0 or higher.",
          ephemeral: true,
        });
      }

      jam.prizePool = amount;
    }

    if (field === "gif") {
      jam.gif = value;
    }

    saveJam(jam);
    await syncJamAnnouncement(interaction.client, jam);

    await interaction.reply({
      content: `Updated jam **${field}**.`,
      ephemeral: true,
    });
  },
};