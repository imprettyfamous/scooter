const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} = require("discord.js");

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
    .setName("post")
    .setDescription("Post a custom Scooter embed.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(option =>
      option
        .setName("channel")
        .setDescription("Where Scooter should post.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("title")
        .setDescription("Embed title.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("body")
        .setDescription("Embed body.")
        .setRequired(true)
    )
    .addStringOption(option =>
    option
        .setName("emoji")
        .setDescription("Optional Scooter emoji for the title.")
        .setRequired(false)
        .addChoices(
        {name: "New", value:"new" },
        { name: "Newspaper", value: "news" },
        { name: "Balloon", value: "balloon" },
        { name: "1st Place", value: "first" },
        { name: "2nd Place", value: "second" },
        { name: "3rd Place", value: "third" },
        { name: "Fire", value: "fire" },
        { name: "Awkward", value: "awkward" }
        )
    )
    .addStringOption(option =>
      option
        .setName("color")
        .setDescription("Embed color.")
        .setRequired(false)
        .addChoices(
          { name: "Neon Yellow", value: "neon_yellow" },
          { name: "Neon Pink", value: "neon_pink" },
          { name: "Neon Red", value: "neon_red" },
          { name: "Neon Blue", value: "neon_blue" },
          { name: "Neon White", value: "neon_white" }
        )
    )
    .addStringOption(option =>
      option
        .setName("image")
        .setDescription("Optional image/GIF URL.")
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName("footer")
        .setDescription("Optional footer.")
        .setRequired(false)
    )
    .addUserOption(option =>
    option
        .setName("spotlight")
        .setDescription("User to spotlight.")
        .setRequired(false)
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel("channel");
    const title = interaction.options.getString("title");
    const emojiKey = interaction.options.getString("emoji");
    const titleEmoji = emojiKey ? emojis[emojiKey] : "";
    const finalTitle = titleEmoji ? `${titleEmoji} ${title}` : title;

    let body = interaction.options.getString("body");
    body = body
    .replace(/\\n/g, "\n")
    .replace(/\|/g, "\n");
    const colorKey = interaction.options.getString("color") || "neon_pink";
    const image = interaction.options.getString("image");
    const footer = interaction.options.getString("footer");
    const spotlightUser = interaction.options.getUser("spotlight");

    const embed = new EmbedBuilder()
      .setTitle(finalTitle)
      .setDescription(body)
      .setColor(COLORS[colorKey] || COLORS.neon_pink);

    if (image) {
      embed.setImage(image);
    }

    if (footer) {
      embed.setFooter({ text: footer });
    }

    if (spotlightUser) {

  embed.setThumbnail(
    spotlightUser.displayAvatarURL({
      size: 512
    })
  );

  embed.setAuthor({
    name: spotlightUser.username,
    iconURL: spotlightUser.displayAvatarURL({
      size: 128
        })
    });
    }

    await channel.send({
      embeds: [embed],
      allowedMentions: { parse: [] },
    });

    await interaction.reply({
      content: `🛴 Posted in ${channel}.`,
      ephemeral: true,
    });
  },
};