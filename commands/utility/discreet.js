const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { status, callAPI } = require('../../common.js');
const { token, personas, endpoint, endpointfallback, aitoken, aitokenfallback, model, fastmodel, clientId } = require("../../config.json");
const { OpenAI } = require('openai');
const openai = new OpenAI({apiKey: aitoken, baseURL: "http://" + endpoint});
const openaifallback = new OpenAI({apiKey: aitokenfallback, baseURL: "http://" + endpointfallback});

module.exports = {
	data: new SlashCommandBuilder().setName('discreet').setDescription('Sends a message to the bot, but only you can see the answer. Works in all servers.').addStringOption((option) => option.setName("message").setRequired(true).setDescription("The message to send to the bot.")),
	async execute(interaction) {
		status("command", "Discreet AI call requested");
		await interaction.deferReply();
		await interaction.reply({ content: await callAPI(openai, openaifallback, interaction.user.id, model, interaction.options.getString("message")), flags: MessageFlags.Ephemeral });
	},
};