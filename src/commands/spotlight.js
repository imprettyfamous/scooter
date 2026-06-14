const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} = require("discord.js");

const { loadConfig } = require("../config/configStore");
const emojis = require("../config/emojis");

const COLORS = {
  neon_yellow: "#fbff05",
  neon_pink: "#ea15fd",
  neon_red: "#ff1744",
  neon_blue: "#00e5ff",
  neon_white: "#f8fafc",
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName("spotlight")
    .setDescription("Post a Fresh Find spotlight.")
    .addStringOption(option =>
      option
        .setName("title")
        .setDescription("What did you find?!")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("body")
        .setDescription("What makes this special? (use | for line breaks)")
        .setRequired(true)
    )
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("(Optional) credit the OP.")
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName("link")
        .setDescription("(Optional) project/post link.")
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName("image")
        .setDescription("Optional image/GIF URL.")
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName("color")
        .setDescription("Embed color (pick your favorite).")
        .setRequired(false)
        .addChoices(
          { name: "Neon Yellow", value: "neon_yellow" },
          { name: "Neon Pink", value: "neon_pink" },
          { name: "Neon Red", value: "neon_red" },
          { name: "Neon Blue", value: "neon_blue" },
          { name: "Neon White", value: "neon_white" }
        )
    ),

  async execute(interaction) {
    const config = loadConfig();

    const isAdmin = interaction.member.permissions.has(
      PermissionFlagsBits.Administrator
    );

    const isScout = interaction.member.roles.cache.has(config.scoutsRoleId);

    if (!isAdmin && !isScout) {
      return interaction.reply({
        content: `${emojis.kissy} You need to be a Scout to use this command.`,
        ephemeral: true,
      });
    }

    const title = interaction.options.getString("title");
    let body = interaction.options.getString("body");
    const user = interaction.options.getUser("user");
    const link = interaction.options.getString("link");
    const image = interaction.options.getString("image");
    const colorKey = interaction.options.getString("color") || "neon_yellow";

    body = body
    .replace(/\\n/g, "\n")
    .replace(/\|/g, "\n");

    if (link) {
      body += `\n\n${link}`;
    }

    const embed = new EmbedBuilder()
      .setTitle(`${emojis.spotlight} FRESH FIND: ${title}`)
      .setDescription(body)
      .setColor(COLORS[colorKey] || COLORS.neon_yellow)
      .setFooter({
        text: `FRESH FIND BY ${interaction.user.username}`,
        iconURL: interaction.user.displayAvatarURL({ size: 128 }),
      });

    if (user) {
      embed.setAuthor({
        name: user.username,
        iconURL: user.displayAvatarURL({ size: 128 }),
      });

      embed.setThumbnail(user.displayAvatarURL({ size: 512 }));
    }

    if (image) {
      embed.setImage(image);
    }

const spotlightMessage = await interaction.channel.send({
  embeds: [embed],
  allowedMentions: { parse: [] },
});

try {
  await spotlightMessage.pin();
} catch (error) {
  console.error(`${emojis.sad} Could not pin spotlight message:`, error);

  return interaction.reply({
    content: `${emojis.news} Fresh Find posted, but I couldn't pin it. Check Scooter's Manage Messages permission.`,
    ephemeral: true,
  });
}

await interaction.reply({
  content: `${emojis.news} Fresh Find posted and pinned!`,
  ephemeral: true,
});
  },
};