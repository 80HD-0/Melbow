// THIS IS A MODIFIED EXAMPLE SCRIPT FROM discordjs.guide! I DID NOT WRITE THIS CODE!

const { SlashCommandBuilder } = require('discord.js');
const { status } = require('../../common.js')

module.exports = {
	data: new SlashCommandBuilder().setName('ping').setDescription('Replies with Pong! Useful to test the bot'),
	async execute(interaction) {
		status("command", "Ping received! Responding...");
		await interaction.reply('Pong!');
	},
};