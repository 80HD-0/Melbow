const { error } = require("node:console");
const { token, personas, endpoint, endpointfallback, aitoken, aitokenfallback, model, fastmodel } = require("./config.json");
const fsp = require('node:fs/promises');
const { styleText } = require('node:util');
const { OpenAI } = require('openai');
let controllers = { "example": new AbortController };

function getController(userid) {
    if (controllers[userid] == null) {
        controllers[userid] = new AbortController;
    }
    return controllers[userid];
}

function cancelRequest(userid) {
    if (controllers[userid] != null) {
        controllers[userid].abort();
        controllers[userid] = new AbortController;
        return("Request aborted successfully.");
    } else {
        return("No request to abort.");
    }
}

async function clearMemory(prompt, userid) {
    status("filesystem", "Clearing memory file for " + userid + " and setting prompt to " + prompt + ".");
    await fsp.rm("./memfiles/" + userid + ".json", { force: true });
    await fsp.writeFile("./memfiles/" + userid + ".json", "[{ \"role\": \"system\", \"content\": \"" + personas[prompt] + "\"}]");
    status("filesystem", "Memory file written: " + styleText(["green"], "\"role\": \"system\", \"content\": \"" + personas[prompt] + "\"}]"));
    try { await fsp.readFile("./userconf/" + userid + ".json") } catch (err) {
        status("filesystem", "Userconf not found, creating userconf file for " + userid + ".");
        genUserConf(userid);
    }
}
async function addMemory(message, role, userid) {
    status("filesystem", "Adding message to memory file for " + userid + ": " + message);
    let messages = JSON.parse(await fsp.readFile("./memfiles/" + userid + ".json"));
    messages.push({ "role": role, "content": message });
    await fsp.writeFile("./memfiles/" + userid + ".json", JSON.stringify(messages));
    status("filesystem", "Memory file written: " + styleText(["green"], JSON.stringify(messages)));
}
function status(type, message) {
    console.log("[" + type.toUpperCase() + "] " + message);
}

async function callAPI(openai, openaifallback, userid, model, message, aicontroller) {
    let airesponse;
    let messages = []
    let realuserid = userid;
    let recipientuserconfraw
    let userconf = JSON.parse(await fsp.readFile('./userconf/' + userid + ".json", 'utf8'));
    if (userconf.joinedmem != "") {
        try {
            recipientuserconfraw = await fsp.readFile("./userconf/" + userconf.joinedmem + ".json");
        } catch (err) {
            status("ai", "User " + userid + " is trying to join " + userconf.joinedmem + "'s memory file, but that user does not exist.");
            return "You are trying to join a user's memory file that does not exist. Please ask them to authorize you first using /authorize.";
        };

        let recipientuserconf = JSON.parse(recipientuserconfraw);

        status("filesystem", "Read " + styleText(["green"], JSON.stringify(recipientuserconf)) + " from recipient's userconf file.");
        status("ai", "Authorized users for " + userconf.joinedmem + ": " + recipientuserconf.authorizedusers);
        if (recipientuserconf.authorizedusers.includes(userid) == false) {
            status("ai", "User " + userid + " is trying to join " + userconf.joinedmem + "'s memory file, but they are not authorized to do so.");
            return "You are not authorized to join this user's memory file. Please ask them to authorize you first using /authorize.";
        }
        realuserid = userconf.joinedmem;
        status("ai", "User " + userid + " is joined to " + realuserid + "'s memory file. Using that instead.");
    }
    status("ai", "Calling AI with model " + model + " and message: " + message);
    try {
        messages = JSON.parse(await fsp.readFile('./memfiles/' + realuserid + ".json", 'utf8'));
    } catch (err) {
        await clearMemory(Object.keys(personas)[0], realuserid);
        messages = JSON.parse(await fsp.readFile('./memfiles/' + realuserid + ".json", 'utf8'));
    }
    status("filesystem", "Read " + styleText(["green"], JSON.stringify(messages)) + " from memory file.");
    messages.push({ "role": "user", "content": message });
    status("ai", "Called AI: " + message);
    let realmodel;
    try {
        airesponse = await openai.chat.completions.create({
            model: model,
            messages: messages
        },
            { signal: aicontroller.signal }
        );
    } catch (err) {
        if (err.message == "Request was aborted.") {
            status("ai", "AI call aborted by user.");
            return "The AI call was aborted by the user.";
        }
        if (endpointfallback != "") {
            status("ai", "AI server failed to respond. (" + err.message + ") Attempting to call fallback endpoint...");
            try {
                airesponse = await openaifallback.chat.completions.create({
                    model: model,
                    messages: messages
                },
                    { signal: aicontroller.signal }
                );
            } catch (err) {
                if (err.message == "Request was aborted.") {
                    status("ai", "AI call aborted by user.");
                    return "The AI call was aborted by the user.";
                }
                status("ai", "Fallback AI server failed to respond. Attempting fast model...");
                try {
                    airesponse = await openaifallback.chat.completions.create({
                        model: fastmodel,
                        messages: messages
                    },
                        { signal: aicontroller.signal }
                    );
                } catch (err) {
                    if (error.message == "Request was aborted.") {
                        status("ai", "AI call aborted by user.");
                        return "The AI call was aborted by the user.";
                    }
                    status("ai", "Fast model failed to respond. No more fallbacks available.");
                    return "The AI server did not respond in time.\nThis is likely because of a prompt or memory file that is too large, but could also be due to an AI server outage.\nUse /clearmemory and try again.\n\n\n" + err.message;
                }
            }
        } else {
            status("ai", "AI server failed to respond. No fallback endpoint set.");
        }
    }
    let plaintextresponse = airesponse.choices[0].message.content;
    messages.push({ "role": "assistant", "content": plaintextresponse });
    await fsp.writeFile("./memfiles/" + realuserid + ".json", JSON.stringify(messages));
    status("filesystem", "Wrote " + styleText(["green"], JSON.stringify(messages)) + " to memory file.");
    status("ai", "Successful response: " + plaintextresponse);
    return plaintextresponse;
}
async function genUserConf(userid) {
    let userconf;
    await fsp.writeFile("./userconf/" + userid + ".json", "{\"fastmodel\": false, \"waitmsgs\": true, \"authorizedusers\": \"\", \"joinedmem\": \"\"}");
}

async function userConf(userid, option, value, mode) {
    let userconf;
    try { userconf = await fsp.readFile("./userconf/" + userid + ".json") } catch (err) {
        status("filesystem", "Userconf not found, creating userconf file for " + userid + ".");
        genUserConf(userid);
    }
    try {
        userconf = JSON.parse(userconf);
    } catch (err) {
        status("filesystem", "Userconf file for " + userid + " is corrupted. Recreating userconf file.");
        genUserConf(userid);
        userconf = JSON.parse(await fsp.readFile("./userconf/" + userid + ".json"));
    }
    if (mode == "set") {
        userconf[option] = value;
    } else if (mode == "join") {
        userconf[option] = userconf[option] + value + ", ";
    } else if (mode == "unjoin") {
        userconf[option] = userconf[option].replaceAll(value + ", ", "");
    }
    await fsp.writeFile("./userconf/" + userid + ".json", JSON.stringify(userconf));
    status("filesystem", "Wrote " + styleText(["green"], JSON.stringify(userconf)) + " to userconf file for " + userid + ".");
}

module.exports = { clearMemory, addMemory, status, callAPI, userConf, genUserConf, getController, cancelRequest };