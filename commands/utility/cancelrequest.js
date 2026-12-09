const { SlashCommandBuilder } = require('discord.js');
const { status, cancelRequest } = require('../../common.js')

module.exports = {
	data: new SlashCommandBuilder().setName('cancelrequest').setDescription('Cancels your current message request if you have one.'),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " requested to cancel their current message request.");
		await interaction.reply(cancelRequest(interaction.user.id));
	},
};