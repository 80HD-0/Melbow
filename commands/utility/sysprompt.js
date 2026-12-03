const { SlashCommandBuilder } = require("discord.js");
const { clearMemory, status } = require("../../common.js");
const { personas } = require("../../config.json");

let personalist = Object.keys(personas);
let i = personalist.length;
let optionlist = [];

while (i > 0) {
	optionlist.push({name: personalist[i - 1], value: personalist[i - 1]});
	i--;
}

module.exports = {
	data: new SlashCommandBuilder().setName("sysprompt").setDescription("Clears your memory with the AI and sets the system prompt to a template.").addStringOption((option) => option.setName("prompt").setChoices(optionlist).setRequired(true).setDescription("The prompt template to use")),
	async execute(interaction) {
        const prompt = interaction.options.getString("prompt");
		status("command", "User " + interaction.user.id + " requested to change their prompt.");
		await clearMemory(prompt, interaction.user.id);
		await interaction.reply("Your memory file was cleared and your prompt was set to " + prompt + "!");
	},
};