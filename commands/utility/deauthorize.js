const { SlashCommandBuilder } = require("discord.js");
const { userConf, status } = require("../../common.js");

module.exports = {
	data: new SlashCommandBuilder().setName("deauthorize").setDescription("Deauthorize another user to prevent them from joining into your memory file!").addUserOption((option) => option.setName("user").setRequired(true).setDescription("Who to authorize")),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " deauthorized " + interaction.options.getUser("user").id + " from joining their memory file.");
		await userConf(interaction.user.id, "authorizedusers", interaction.options.getUser("user").id, "unjoin");
		await interaction.reply("Deauthorized " + interaction.options.getUser("user") + " from joining your memory file!");
	},
};