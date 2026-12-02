const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

const BAR_WIDTH = 39;
const FRAMES = [0, 7, 13, 20, 26, 33, 39];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("send")
    .setDescription("Show the friend request loading animation"),

  async execute(interaction) {
    await interaction.deferReply();

    for (const filled of FRAMES) {
      const bar = "#".repeat(filled) + "-".repeat(BAR_WIDTH - filled);
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setDescription(`Friend Request will be sent!\n\n${bar}`);

      await interaction.editReply({ embeds: [embed] });

      if (filled < BAR_WIDTH) {
        await new Promise((resolve) => setTimeout(resolve, 1100));
      }
    }
  },
};
