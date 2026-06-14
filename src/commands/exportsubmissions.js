const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require("discord.js");

const { loadJam } = require("../jams/jamStore");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("exportsubmissions")
    .setDescription(
      "View all game jam submissions."
    )
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    ),

  async execute(interaction) {

    const jam = loadJam();

    if (!jam.submissions?.length) {
      return interaction.reply({
        content:
          "No submissions have been received yet.",
        ephemeral: true,
      });
    }

    let output =
      `🎮 **JAM SUBMISSIONS**\n\n`;

    jam.submissions.forEach(
      (submission, index) => {

        output +=
          `${index + 1}. **${submission.gameName}**\n` +
          `by ${submission.username}\n` +
          `<${submission.gameLink}>\n\n`;
      }
    );

    output +=
      `Total Submissions: ${jam.submissions.length}`;

    await interaction.reply({
    content: output,
    allowedMentions: { parse: [] },
    });
  },
};