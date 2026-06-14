const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { createJam } = require("../jams/jamActions");
const { renderJamMessage } = require("../jams/jamRenderer");
const { saveJam } = require("../jams/jamStore");
const { pickAndRemoveTheme } = require("../jams/themePicker");
const emojis = require("../config/emojis");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("newgamejam")
    .setDescription("Create a new Level Select game jam.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(option =>
    option
        .setName("deadline")
        .setDescription("Submission deadline in ISO format, like 2026-06-17T23:59:00-07:00")
        .setRequired(true)
    )
    .addIntegerOption(option =>
    option
        .setName("prizepool")
        .setDescription("Prize pool amount. Use 0 for no prize.")
        .setRequired(true)
    )
    .addChannelOption(option =>
    option
        .setName("channel")
        .setDescription("Where Scooter should post the jam.")
        .setRequired(true)
    )
    .addStringOption(option =>
    option
        .setName("theme")
        .setDescription("The game jam theme. Leave blank for Scooter to choose.")
        .setRequired(false)
    )
    .addStringOption(option =>
    option
        .setName("gif")
        .setDescription("Optional GIF/image URL for the jam embed.")
        .setRequired(false)
    ),

  async execute(interaction) {
    let theme = interaction.options.getString("theme");
    const submissionsCloseAt = interaction.options.getString("deadline");
    const prizePool = interaction.options.getInteger("prizepool");
    const targetChannel = interaction.options.getChannel("channel");
    const gif = interaction.options.getString("gif");

    const parsedDeadline = new Date(submissionsCloseAt);

    if (Number.isNaN(parsedDeadline.getTime())) {
      return interaction.reply({
        content: `${emojis.scooter} That deadline doesn't look valid. Use something like \`2026-06-17T23:59:00-07:00\`.`,
        ephemeral: true,
      });
    }
    

    if (!theme) {
    theme = pickAndRemoveTheme();

    if (!theme) {
        return interaction.reply({
        content: "🛴 No theme was provided, and Scooter has no theme suggestions left.",
        ephemeral: true,
        });
    }
    }

    const jam = createJam({
    theme,
    submissionsCloseAt,
    prizePool,
    guildId: interaction.guildId,
    channelId: targetChannel.id,
    gif,
    });

    const announcement =
    await targetChannel.send(
    renderJamMessage(jam)
     );

    jam.announcement.channelId = targetChannel.id;
    jam.announcement.messageId = announcement.id;
    saveJam(jam);

    await interaction.reply({
      content:
        `${emojis.jam} **Game jam created!**\n\n` +
        `Theme: **${jam.theme}**\n` +
        `Deadline: <t:${Math.floor(parsedDeadline.getTime() / 1000)}:F>\n` +
        `Prize Pool: **$${jam.prizePool}**\n\n` +
        `Saved to \`activeJam.json\`.`,
      ephemeral: true,
    });
  },
};