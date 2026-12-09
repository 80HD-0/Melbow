const { SlashCommandBuilder } = require("discord.js");
const { userConf, status } = require("../../common.js");

module.exports = {
	data: new SlashCommandBuilder().setName("waitmsgs").setDescription("Allows you to change whether or not waiting messages appear under AI responses.").addBooleanOption((option) => option.setName("waitmsgs").setRequired(true).setDescription("Whether or not to do waiting messages")),
	async execute(interaction) {
		status("command", "User " + interaction.user.id + " requested to enable/disable waitmsgs.");
		await userConf(interaction.user.id, "waitmsgs", interaction.options.getBoolean("waitmsgs"), "set");
		await interaction.reply("Waitmessages have been set to " + interaction.options.getBoolean("waitmsgs") + "!");
	},
};