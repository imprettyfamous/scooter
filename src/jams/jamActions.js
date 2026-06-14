const { loadJam, saveJam } = require("./jamStore");
const { renderJamMessage } = require("./jamRenderer");

function createJam({ theme, submissionsCloseAt, prizePool, guildId, channelId, gif }) {
  const jam = {
    active: true,
    jamId: `jam_${Date.now()}`,
    theme,
    startsAt: new Date().toISOString(),
    submissionsCloseAt,
    prizePool,
    currency: "USD",
    status: "submissions_open",
    gif: gif || null,
    announcement: {
      guildId,
      channelId,
      messageId: null,
    },
    submissions: [],
  };

  saveJam(jam);
  return jam;
}

async function syncJamAnnouncement(client, jam = loadJam()) {
  if (!jam.announcement?.channelId || !jam.announcement?.messageId) {
    console.log("Cannot sync jam announcement: missing channelId or messageId.");
    return;
  }

  const channel = await client.channels.fetch(jam.announcement.channelId);
  const message = await channel.messages.fetch(jam.announcement.messageId);

  await message.edit(renderJamMessage(jam));
}

function submitToJam({ userId, username, gameName, gameLink }) {
  const jam = loadJam();

  if (!jam.active || jam.status !== "submissions_open") {
    return {
      ok: false,
      reason: "Submissions are closed.",
    };
  }

  try {
  const url = new URL(gameLink);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Invalid protocol.");
    }
    } catch {
    return {
        ok: false,
        reason: "That game link does not look valid. Please submit a full link like `https://yourname.itch.io/your-game`.",
    };
    }

  const existingIndex = jam.submissions.findIndex(
    submission => submission.userId === userId
  );

  const submissionData = {
    userId,
    username,
    gameName,
    gameLink,
    submittedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    jam.submissions[existingIndex] = {
      ...jam.submissions[existingIndex],
      ...submissionData,
      updatedAt: new Date().toISOString(),
    };

    saveJam(jam);

    return {
      ok: true,
      type: "updated",
      jam,
    };
  }

  jam.submissions.push(submissionData);
  saveJam(jam);

  return {
    ok: true,
    type: "created",
    jam,
  };
}

function attachAnnouncementMessage(jam, messageId) {
  jam.announcement.messageId = messageId;
  saveJam(jam);
  return jam;
}

module.exports = {
  createJam,
  syncJamAnnouncement,
  attachAnnouncementMessage,
  submitToJam,
};