const { SlashCommandBuilder } = require('discord.js');
const { clearMemory, addMemory, status } = require('../../common.js')

module.exports = {
	data: new SlashCommandBuilder().setName('userprompt').setDescription('Adds a second prompt that the AI will try to add to the first one.').addStringOption((option) => option.setName("prompt").setRequired(true).setDescription("The prompt to add to your memory file.")),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " requested to set a user prompt.");
		await addMemory("The following is a prompt from your user that modifies your original prompt. Follow both to the best of your ability. If there are multiple of these, follow the last one. Here is the user prompt: " + interaction.options.getString("prompt"), "system", interaction.user.id);
		await interaction.reply('Your custom prompt was set!');
	},
};