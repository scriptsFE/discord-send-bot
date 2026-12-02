const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

const BAR_WIDTH = 39;
const FRAMES = [0, 7, 13, 20, 26, 33, 39];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("send")
    .setDescription("Show the entered number and friend request message")
    .addIntegerOption((option) =>
      option
        .setName("number")
        .setDescription("Enter a number from 1 to 39")
        .setMinValue(1)
        .setMaxValue(39)
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("discord_id")
        .setDescription("Paste here the Discord ID (17–20 digits)")
        .setMinLength(17)
        .setMaxLength(20)
        .setRequired(true)
    ),

  async execute(interaction) {
    const outputNumber = interaction.options.getInteger("number", true);
    const discordId = interaction.options.getString("discord_id", true);
    if (!/^\d{17,20}$/.test(discordId)) {
      return interaction.reply({
        content: "target user discord id (enable dev options to copy their id",
        ephemeral: true,
      });
    }

    await interaction.deferReply();

    for (const filled of FRAMES) {
      const bar = "▓".repeat(filled) + "▒".repeat(BAR_WIDTH - filled);
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setDescription("Friend Request will be sent")
        .addFields(
          { name: "total number", value: String(outputNumber), inline: true },
          { name: "Discord ID", value: discordId, inline: true },
          { name: "finisher", value: bar, inline: false }
        );

      await interaction.editReply({ embeds: [embed] });

      if (filled < BAR_WIDTH) {
        await new Promise((resolve) => setTimeout(resolve, 1100));
      }
    }
  },
};
