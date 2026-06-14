const {
  SlashCommandBuilder,
  PermissionFlagsBits,
} = require("discord.js");

const { loadConfig, saveConfig } = require("../config/configStore");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setscoutrole")
    .setDescription("Set the role allowed to use /spotlight.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addRoleOption(option =>
      option
        .setName("role")
        .setDescription("The new Scouts role.")
        .setRequired(true)
    ),

  async execute(interaction) {
    const role = interaction.options.getRole("role");

    const config = loadConfig();
    config.scoutsRoleId = role.id;
    saveConfig(config);

    await interaction.reply({
      content: `🛴 Scouts role updated to ${role}.`,
      ephemeral: true,
    });
  },
};