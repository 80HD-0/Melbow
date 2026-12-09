const { SlashCommandBuilder } = require("discord.js");
const { userConf, status } = require("../../common.js");

module.exports = {
	data: new SlashCommandBuilder().setName("joinmem").setDescription("Join another person's conversation with the bot! Requires them to authorize you.").addUserOption((option) => option.setName("user").setRequired(false).setDescription("Who to join, leave blank to unjoin")),
	async execute(interaction) {
		if (interaction.options.getUser("user") == null) {
			status("command", "User " + interaction.user.id + " unjoined their memory file.");
			await userConf(interaction.user.id, "joinedmem", "", "set");
			await interaction.reply("Unjoined your memory file!");
			return;
		}
		status("command", "User " + interaction.user.id + " joined " + interaction.options.getUser("user").id + "'s memory file.");
		await userConf(interaction.user.id, "joinedmem", interaction.options.getUser("user").id, "set");
		await interaction.reply("Joined " + interaction.options.getUser("user") + "'s memory file! Make sure you are authorized to do so or messages will fail to send.");
	},
};