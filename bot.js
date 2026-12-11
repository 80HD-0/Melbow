const { Client, Events, GatewayIntentBits, Collection, SlashCommandBuilder, REST } = require('discord.js');
const { OpenAI } = require('openai');
const { clearMemory, status, callAPI, genUserConf, getController } = require('./common.js');
const fsp = require('node:fs/promises');
const fs = require('node:fs');
const path = require('node:path');
const { styleText } = require('node:util');


status("startup", "Modules loaded successfully!");
status("startup", "Loading config...");
const { token, personas, endpoint, endpointfallback, aitoken, aitokenfallback, model, fastmodel, clientId, loadingmsgs } = require("./config.json");
const openai = new OpenAI({apiKey: aitoken, baseURL: "http://" + endpoint});
const openaifallback = new OpenAI({apiKey: aitokenfallback, baseURL: "http://" + endpointfallback});
status("startup", "Config loaded successfully! Connecting to discord...");

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

let loggedin = false;

client.once(Events.ClientReady, (readyClient) => {
	status("startup", "Successfully logged in as " + readyClient.user.tag);
    loggedin = true;
});

client.login(token);

// THIS IS AN EXAMPLE CODEBLOCK FROM discordjs.guide! I DID NOT WRITE THIS CODE!

client.commands = new Collection();

const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		const command = require(filePath);
		// Set a new item in the Collection with the key as the command name and the value as the exported module
		if ('data' in command && 'execute' in command) {
			client.commands.set(command.data.name, command);
		} else {
			console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
		}
	}
}

client.on(Events.InteractionCreate, async (interaction) => {
	if (!interaction.isChatInputCommand()) return;
	const command = interaction.client.commands.get(interaction.commandName);

	if (!command) {
		console.error(`No command matching ${interaction.commandName} was found.`);
		return;
	}

	try {
		await command.execute(interaction);
	} catch (error) {
		console.error(error);
		if (interaction.replied || interaction.deferred) {
			await interaction.followUp({
				content: 'There was an error while executing this command!',
			});
		} else {
			await interaction.reply({
				content: 'There was an error while executing this command!',
			});
		}
	}
});

// End example block

setTimeout(() => {
    if (loggedin) {
        status("startup", "Startup sequence successfully completed!");
    } else {
        status("startup", "Discord API failed to respond in time. Check token and internet connection.");
        process.exit(1);
    }
}, 2500);

client.on('messageCreate', async (message) => { // actual loop
	await fsp.mkdir("./memfiles", { recursive: true }); // very dirty fix, less dirty than wrapping the entire script in async
	await fsp.mkdir("./userconf", { recursive: true });	
    if(message.mentions.has(client.user.id)) {
        let waitmessage;
        let waitresponsecache = waitresponse();
		let userconf;
		try {userconf = await fsp.readFile("./userconf/" + message.author.id + ".json")} catch (err) {
			status("filesystem", "Userconf not found, creating userconf file for " + message.author.id + ".");
			genUserConf(message.author.id);
		}
		try {
			userconf = JSON.parse(userconf);
		} catch (err) {
			status("filesystem", "Userconf file for " + message.author.id + " is corrupted. Recreating userconf file.");
			genUserConf(message.author.id);
			userconf = JSON.parse(await fsp.readFile("./userconf/" + message.author.id + ".json"));
		}
		if (userconf.waitmsgs == true) {
			try {
				waitmessage = await message.reply({content: "Response loading...\n-# " + waitresponsecache, allowedMentions: { repliedUser: false }});
			} catch (err) {
				return;
			}
		}
		let localmodel = model;
		if (userconf.fastmodel == true) {
			localmodel = fastmodel;
		}
		status("ai", "Using model " + localmodel + " because userconf.fastmodel is set to " + userconf.fastmodel + ".");
		let airesponsecache;
        airesponsecache = await callAPI(openai, openaifallback, message.author.id, localmodel, promptfilter(message.content, message.author), getController(message.author.id));
		try {
		    let aimessage = await message.reply(airesponsecache);
		} catch (err) {
			if (err.code == 50035) {
				status("ai", "Failed to send a message in channel " + message.channel.id + " because the message it is replying to was deleted.");
				message.channel.send(airesponsecache);
				message.channel.send("The AI tried to respond, but the message it was replying to was deleted. Please try again.");
				return;
			}
			status("ai", "Failed to send a message in channel " + message.channel.id + ". This is likely because the bot does not have permission to send messages in this channel.");
			return;
		}
		try {
        	await waitmessage.delete();
		} catch (err) {}
    }
});

function promptfilter(prompt, user) {
    let finale = prompt;
    if (finale.replaceAll("<@" + clientId + ">", "") == "" || finale.replaceAll("<@" + clientId + ">", "") == " ") {
        finale = "[EMPTY MESSAGE]"
    }
    finale = "User " + user.displayName + ": " + finale;
    finale = finale.replaceAll("<@" + clientId + ">", "(Mentioned you)");
	finale = finale.replace(/<@(\d+)>/g, (match, id, offset) => {
		const member = client.users.cache.get(id);
		if (offset > 0 && finale[offset - 1] === "\\") {
			return match;
		}
		if (member) {
			return "[User " + member.displayName + "]";
		} else {return "Unknown User";}
	});
    return finale;
}

function waitresponse() {
    let randomNumber = Math.floor(Math.random() * 11); //*should* be 0-10??
    return loadingmsgs[randomNumber];
}