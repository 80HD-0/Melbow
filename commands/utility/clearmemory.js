const { SlashCommandBuilder } = require('discord.js');
const { clearMemory, status } = require('../../common.js')
const { personas } = require('../../config.json')

module.exports = {
	data: new SlashCommandBuilder().setName('clearmemory').setDescription('Clears your memory with the AI.'),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " requested to clear their memory file.");
		await clearMemory(Object.keys(personas)[0], interaction.user.id);
		await interaction.reply('Your memory file was cleared and set to the default prompt!');
	},
};