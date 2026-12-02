const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");

const BAR_WIDTH = 9;
const FRAME_DELAY = 1500; // ms between updates

const MAX_USES = 4;
const LOCK_MS = 4 * 60 * 1000;
const RESET_MS = 10 * 60 * 1000; // use count resets after 10 min of no use

const usage = new Map(); // userId -> { count, lastUse, lockedUntil }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeBar(filled) {
  return `[ ${"▓".repeat(filled)}${"▒".repeat(BAR_WIDTH - filled)} ]`;
}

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
        content: "Invalid ID. Enable developer mode to copy a user's ID.",
        flags: MessageFlags.Ephemeral,
      });
    }

    // rate limit: check lock
    const now = Date.now();
    const entry = usage.get(interaction.user.id) ?? { count: 0, lastUse: 0, lockedUntil: 0 };

    if (entry.lockedUntil > now) {
      const unlock = Math.floor(entry.lockedUntil / 1000);
      return interaction.reply({
        content: `You're rate limited. Try again <t:${unlock}:R>.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    // look up the target profile (a bad ID doesn't use up one of your 4 uses)
    let target;
    try {
      target = await interaction.client.users.fetch(discordId);
    } catch {
      return interaction.reply({
        content: "I couldn't find a user with that ID.",
        flags: MessageFlags.Ephemeral,
      });
    }

    // rate limit: count this use
    if (now - entry.lastUse > RESET_MS) entry.count = 0;

    entry.count += 1;
    entry.lastUse = now;
    if (entry.count >= MAX_USES) {
      entry.lockedUntil = now + LOCK_MS;
      entry.count = 0;
    }
    usage.set(interaction.user.id, entry);

    await interaction.deferReply();

    const avatar = target.displayAvatarURL({ size: 256 });

    for (let filled = 1; filled <= BAR_WIDTH; filled++) {
      const done = filled === BAR_WIDTH;

      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setAuthor({
          name: target.globalName ?? target.username,
          iconURL: avatar,
        })
        .setThumbnail(avatar)
        .setTitle(done ? "Friend request sent" : "Sending friend request")
        .addFields(
          { name: "Amount", value: `**${outputNumber}**`, inline: true },
          { name: "Target", value: `\`${discordId}\``, inline: true },
          { name: "Progress", value: makeBar(filled), inline: false }
        )
        .setFooter({
          text: `Requested by ${interaction.user.username}`,
          iconURL: interaction.user.displayAvatarURL(),
        });

      await interaction.editReply({ embeds: [embed] });

      if (!done) await sleep(FRAME_DELAY);
    }
  },
};
