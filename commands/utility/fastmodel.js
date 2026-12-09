const { SlashCommandBuilder } = require("discord.js");
const { userConf, status } = require("../../common.js");

module.exports = {
	data: new SlashCommandBuilder().setName("fastmodel").setDescription("Allows you to change whether or not to respond using the fast AI. Not available on all bot instances").addBooleanOption((option) => option.setName("fastmodel").setRequired(true).setDescription("Whether or not to use the fast model")),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " requested to enable/disable fastmodel.");
		await userConf(interaction.user.id, "fastmodel", interaction.options.getBoolean("fastmodel"), "set");
		await interaction.reply("Fast model has been set to " + interaction.options.getBoolean("fastmodel") + "!");
	},
};