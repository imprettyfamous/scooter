require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Collection,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require("discord.js");
const newGameJamCommand = require("./src/commands/newgamejam");
const editJamCommand = require("./src/commands/editjam");
const closeJamCommand = require("./src/commands/closejam");
const exportSubmissionsCommand = require("./src/commands/exportsubmissions");
const postCommand = require("./src/commands/post");
const exportSubmissionsToFileCommand = require("./src/commands/exportsubmissionstofile");
const spotlightCommand = require("./src/commands/spotlight");
const setScoutRoleCommand = require("./src/commands/setscoutrole");
const suggestJamThemeCommand = require("./src/commands/suggestjamtheme");
const viewJamThemesCommand = require("./src/commands/viewjamthemes");
const clearJamThemesCommand = require("./src/commands/clearjamthemes");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});


client.commands = new Collection();
client.commands.set(newGameJamCommand.data.name, newGameJamCommand);
client.commands.set(editJamCommand.data.name, editJamCommand);
client.commands.set(closeJamCommand.data.name, closeJamCommand);
client.commands.set(exportSubmissionsCommand.data.name, exportSubmissionsCommand);
client.commands.set(postCommand.data.name, postCommand);
client.commands.set(exportSubmissionsToFileCommand.data.name, exportSubmissionsToFileCommand);
client.commands.set(spotlightCommand.data.name, spotlightCommand);
client.commands.set(setScoutRoleCommand.data.name, setScoutRoleCommand);
client.commands.set(suggestJamThemeCommand.data.name, suggestJamThemeCommand);
client.commands.set(viewJamThemesCommand.data.name, viewJamThemesCommand);
client.commands.set(clearJamThemesCommand.data.name, clearJamThemesCommand);

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);
  console.log("Guild count:", client.guilds.cache.size);

await client.application.commands.set([
  newGameJamCommand.data.toJSON(),
  editJamCommand.data.toJSON(),
  closeJamCommand.data.toJSON(),
  exportSubmissionsCommand.data.toJSON(),
  postCommand.data.toJSON(),
  exportSubmissionsToFileCommand.data.toJSON(),
  spotlightCommand.data.toJSON(),
  setScoutRoleCommand.data.toJSON(),
  suggestJamThemeCommand.data.toJSON(),
  viewJamThemesCommand.data.toJSON(),
  clearJamThemesCommand.data.toJSON(),
]);

  console.log("Slash commands registered.");
});

client.on("interactionCreate", async interaction => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      await command.execute(interaction);
      return;
    }

    if (interaction.isButton()) {
      if (interaction.customId === "jam_submit") {
        const modal = new ModalBuilder()
          .setCustomId("jam_submission_modal")
          .setTitle("Submit Your Game");

        const gameNameInput = new TextInputBuilder()
          .setCustomId("game_name")
          .setLabel("Game Name")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

        const gameLinkInput = new TextInputBuilder()
          .setCustomId("game_link")
          .setLabel("Game Link")
          .setPlaceholder("https://yourname.itch.io/your-game")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

        modal.addComponents(
          new ActionRowBuilder().addComponents(gameNameInput),
          new ActionRowBuilder().addComponents(gameLinkInput)
        );

        await interaction.showModal(modal);
        return;
      }
    }

    if (interaction.isModalSubmit()) {
      if (interaction.customId === "jam_submission_modal") {
        const { submitToJam, syncJamAnnouncement } = require("./src/jams/jamActions");

        const gameName = interaction.fields.getTextInputValue("game_name");
        const gameLink = interaction.fields.getTextInputValue("game_link");

        const result = submitToJam({
          userId: interaction.user.id,
          username: interaction.user.username,
          gameName,
          gameLink,
        });

        if (!result.ok) {
          await interaction.reply({
            content: `🛴 ${result.reason}`,
            ephemeral: true,
          });
          return;
        }

        await syncJamAnnouncement(interaction.client, result.jam);

        await interaction.reply({
          content:
            result.type === "updated"
              ? "🛴 Submission updated!"
              : "🛴 Submission received!",
          ephemeral: true,
        });

        return;
      }
    }
  } catch (error) {
    console.error(error);

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({
        content: "Scooter crashed while handling that interaction.",
        ephemeral: true,
      });
    } else {
      await interaction.reply({
        content: "Scooter crashed while handling that interaction.",
        ephemeral: true,
      });
    }
  }
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  if (message.content === "!scooter") {
    message.reply("beep beep 🛴 Level Select is online!");
  }
});

client.login(process.env.DISCORD_TOKEN);