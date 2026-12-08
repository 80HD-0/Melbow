const { SlashCommandBuilder } = require('discord.js');
const { status, cancelAI } = require('../../common.js')

module.exports = {
	data: new SlashCommandBuilder().setName('cancelai').setDescription('Cancels the current AI call.'),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " requested to cancel their AI call.");
		cancelAI();
		await interaction.reply('Your AI call was cancelled!');
	},
};