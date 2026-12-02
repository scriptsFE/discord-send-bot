const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

const BAR_WIDTH = 39;
const FRAMES = [0, 7, 13, 20, 26, 33, 39];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("send")
    .setDescription("Show a random number and friend request message")
    .addStringOption((option) =>
      option
        .setName("discord_id")
        .setDescription("Paste here the Discord ID (17–20 digits)")
        .setMinLength(17)
        .setMaxLength(20)
        .setRequired(true)
    ),

  async execute(interaction) {
    const discordId = interaction.options.getString("discord_id", true);
    if (!/^\d{17,20}$/.test(discordId)) {
      return interaction.reply({
        content: "Paste a numeric Discord ID that is 17–20 digits long.",
        ephemeral: true,
      });
    }

    const outputNumber = Math.floor(Math.random() * 39) + 1;
    await interaction.deferReply();

    for (const filled of FRAMES) {
      const bar = "#".repeat(filled) + "-".repeat(BAR_WIDTH - filled);
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setDescription("Friend Request will be sent!")
        .addFields(
          { name: "Output number", value: String(outputNumber), inline: true },
          { name: "Discord ID", value: discordId, inline: true },
          { name: "Loading", value: bar, inline: false }
        );

      await interaction.editReply({ embeds: [embed] });

      if (filled < BAR_WIDTH) {
        await new Promise((resolve) => setTimeout(resolve, 1100));
      }
    }
  },
};
