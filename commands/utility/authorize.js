const { SlashCommandBuilder } = require("discord.js");
const { userConf, status } = require("../../common.js");

module.exports = {
	data: new SlashCommandBuilder().setName("authorize").setDescription("Authorize another user to join into your memory file!").addUserOption((option) => option.setName("user").setRequired(true).setDescription("Who to authorize")),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " authorized " + interaction.options.getUser("user").id + " to join their memory file.");
		await userConf(interaction.user.id, "authorizedusers", interaction.options.getUser("user").id, "join");
		await interaction.reply("Authorized " + interaction.options.getUser("user") + " to join your memory file!");
	},
};