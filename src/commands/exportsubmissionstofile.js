const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  AttachmentBuilder,
} = require("discord.js");

const { loadJam } = require("../jams/jamStore");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("exportsubmissionstofile")
    .setDescription("Export game jam submissions as a text file.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const jam = loadJam();

    if (!jam.submissions?.length) {
      return interaction.reply({
        content: "No submissions have been received yet.",
        ephemeral: true,
      });
    }

    let output = "";
    output += "LEVEL SELECT GAME JAM SUBMISSIONS\n";
    output += "=================================\n\n";
    output += `Theme: ${jam.theme}\n`;
    output += `Total Submissions: ${jam.submissions.length}\n\n`;

    jam.submissions.forEach((submission, index) => {
      output += `${index + 1}. ${submission.gameName}\n`;
      output += `By: ${submission.username}\n`;
      output += `Link: ${submission.gameLink}\n\n`;
    });

    const file = new AttachmentBuilder(
      Buffer.from(output, "utf-8"),
      {
        name: `jam-submissions-${jam.jamId}.txt`,
      }
    );

    await interaction.reply({
      content: "🛴 Exported submissions:",
      files: [file],
    });
  },
};