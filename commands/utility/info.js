// THIS IS A MODIFIED EXAMPLE SCRIPT FROM discordjs.guide! I DID NOT WRITE ALL OF THIS CODE!

const { SlashCommandBuilder } = require('discord.js');
const { status } = require('../../common.js')

module.exports = {
	data: new SlashCommandBuilder().setName('info').setDescription('Gives version info'),
	async execute(interaction) {
		await interaction.reply('This bot is running Melbow engine Public 1.2 HOTFIX, which you can access here: https://github.com/80HD-0/Melbow');
	},
};
