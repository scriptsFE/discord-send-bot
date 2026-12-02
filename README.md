# Discord Send Bot

A minimal Discord.js v14 bot with a `/send` command. The command displays
"Friend Request will be sent!", a random number from 1–39, the supplied Discord
ID, and a 39-character animated ASCII loading bar inside a red-accent Discord
embed. It only displays the message; it does not send an actual friend request.

Use `/send discord_id:<numeric Discord ID>` to run the command. The ID must be
17–20 digits. After changing slash command options, run `npm run deploy` again.

## Setup

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in the values locally:
   - `DISCORD_TOKEN`: your bot token
   - `CLIENT_ID`: your Discord application ID
   - `GUILD_ID`: the server ID where you want to test the command
4. Invite the bot to that server with the `bot` and `applications.commands`
   scopes.
5. Register the slash command with `npm run deploy`.
6. Start the bot with `npm start`.

Keep `.env` private; never commit or share it.
