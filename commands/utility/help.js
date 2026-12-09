// THIS IS A MODIFIED EXAMPLE SCRIPT FROM discordjs.guide! I DID NOT WRITE ALL OF THIS CODE!

const { SlashCommandBuilder } = require('discord.js');
const { status } = require('../../common.js')

module.exports = {
	data: new SlashCommandBuilder().setName('help').setDescription('Gives help for the bot. Not a liscened therapist.'),
	async execute(interaction) {
		await interaction.reply('Melbow help: \n\n**/info** - Gives version info\n**/ping** - Replies with Pong! Useful to test the bot\n**/sysprompt** - Changes the system prompt to one of a few owner-set presets\n**/userprompt** - Adds a second prompt that the AI will try to add to the first one.\n**/help** - Displays this message\n**/discreet** - Sends a message to the bot, but only you can see the answer. Works in all servers.\n**/waitmsgs** - Allows you to disable the waiting/loading messages from the bot.\n**/fastmodel** - Allows you to switch to a faster AI model that responds quicker in exchange for worse quality.\n**authorize** - Authorizes another user to join your memory file\n**deauthorize** - Same as authorize, but in reverse\n**joinmem** - Allows you to join in the bot conversation of another user who has authorized you. Pass in no user to unjoin.\n**cancelrequest** - Allows you to cancel any current message requests.\n\n**Note:** This bot is running the open-source Melbow engine. It is not unique or developed by the bot owner (unless the bot owner is 80HD-0).');
	},
};