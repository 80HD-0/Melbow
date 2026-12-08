const { error } = require("node:console");
const { token, personas, endpoint, endpointfallback, aitoken, aitokenfallback, model, fastmodel } = require("./config.json");
const fsp = require('node:fs/promises');
const { styleText } = require('node:util');
const { OpenAI } = require('openai');

async function clearMemory(prompt, userid) {
    status("filesystem", "Clearing memory file for " + userid + " and setting prompt to " + prompt + ".");
    await fsp.rm("./memfiles/" + userid + ".json", { force: true });
    await fsp.writeFile("./memfiles/" + userid + ".json", "[{ \"role\": \"system\", \"content\": \"" + personas[prompt] + "\"}]");  
    status("filesystem", "Memory file written: " + styleText(["green"], "\"role\": \"system\", \"content\": \"" + personas[prompt] + "\"}]"));
    try {await fsp.readFile("./userconf/" + userid + ".json")} catch (err) {
        status("filesystem", "Userconf not found, creating userconf file for " + userid + ".");
        await fsp.writeFile("./userconf/" + userid + ".json", "{\"fastmodel\": false, \"waitmsgs\": true}");  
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
    let messages = [];
    try {
        messages = JSON.parse(await fsp.readFile('./memfiles/' + userid + ".json", 'utf8'));
    } catch (err) {
        await clearMemory("Lilly", userid);
        messages = JSON.parse(await fsp.readFile('./memfiles/' + userid + ".json", 'utf8'));
    }
    status("filesystem", "Read " + styleText(["green"], JSON.stringify(messages)) + " from memory file.");
    messages.push({"role": "user", "content": message});
    status("ai", "Called AI: " + message);
    let realmodel;
    try {
        airesponse = await openai.chat.completions.create({
            model: model,
            messages: messages
        }, 
        { signal: aicontroller.signal }
    );
    } catch(err) {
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
    messages.push({"role": "assistant", "content": plaintextresponse});
    await fsp.writeFile("./memfiles/" + userid + ".json", JSON.stringify(messages));
    status("filesystem", "Wrote " + styleText(["green"], JSON.stringify(messages)) + " to memory file.");
    status("ai", "Successful response: " + plaintextresponse);
    return plaintextresponse;
}
async function userConf(userid, option, value) {
    let userconf;
    try {userconf = await fsp.readFile("./userconf/" + userid + ".json")} catch (err) {
        status("filesystem", "Userconf not found, creating userconf file for " + userid + ".");
        await fsp.writeFile("./userconf/" + userid + ".json", "{\"fastmodel\": false, \"waitmsgs\": true}");  
    }
    try {
        userconf = JSON.parse(userconf);
    } catch (err) {
        status("filesystem", "Userconf file for " + userid + " is corrupted. Recreating userconf file.");
        await fsp.writeFile("./userconf/" + userid + ".json", "{\"fastmodel\": false, \"waitmsgs\": true}");  
        userconf = JSON.parse(await fsp.readFile("./userconf/" + userid + ".json"));
    }
    userconf[option] = value;
    await fsp.writeFile("./userconf/" + userid + ".json", JSON.stringify(userconf));
    status("filesystem", "Wrote " + styleText(["green"], JSON.stringify(userconf)) + " to userconf file for " + userid + ".");
}

module.exports = { clearMemory, addMemory, status, callAPI, userConf };