const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const emojis = require("../config/emojis");

function renderJamMessage(jam) {
  const isClosed = jam.status === "submissions_closed";
  const deadlineUnix = Math.floor(new Date(jam.submissionsCloseAt).getTime() / 1000);

  const prizeText =
    jam.prizePool > 0
      ? `$${jam.prizePool}`
      : "Community Glory ✨";

const submissionCount = jam.submissions?.length || 0;

const submissionsText =
  submissionCount > 0
    ? `${submissionCount}`
    : "Waiting for the first brave dev 🛠️";

const description = isClosed
  ? `**Theme:** ${jam.theme}\n` +
    `**Submissions:** ${submissionCount}\n` +
    `**Prize Pool:** ${prizeText}\n\n` +
    `Thanks to everyone who participated!\n\n` +
    `👀 Be on the lookout for results!`
  : `**Theme:** ${jam.theme}\n` +
    `**Deadline:** <t:${deadlineUnix}:F>\n` +
    `<t:${deadlineUnix}:R>\n` +
    `**Prize Pool:** ${prizeText}\n` +
    `**Submissions:** ${submissionsText}`;

  const embed = new EmbedBuilder()
    .setTitle(
    isClosed
        ? `${emojis.balloon} GAME JAM: CLOSED!`
        : `${emojis.fire || emojis.balloon} GAME JAM: ACTIVE!`
    )
    .setDescription(description)
    .setColor(isClosed ? "#fbff05" : "#ea15fd");

  if (jam.gif) {
    embed.setImage(jam.gif);
  }

  const donateButton = new ButtonBuilder()
    .setLabel("Donate")
    .setStyle(ButtonStyle.Link)
    .setURL("https://ko-fi.com/s/352cd70514");

  const row = new ActionRowBuilder();

  if (!isClosed) {
    row.addComponents(
      new ButtonBuilder()
        .setCustomId("jam_submit")
        .setLabel("Submit")
        .setStyle(ButtonStyle.Primary),
      donateButton
    );
  } else {
    row.addComponents(donateButton);
  }

  return {
    embeds: [embed],
    components: [row],
  };
}

module.exports = {
  renderJamMessage,
};