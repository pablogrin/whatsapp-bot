import {start} from "./core";
import {evaluateRules, loadRules} from "./rules.js";
import {enqueue} from "./queue.js";
import {extractText} from "./utils.js";
import type {RuleContext} from "./types.js";
import {appLogger} from "./logger.js";

loadRules();

start(async (sock, msg) => {
    if (!msg.key || !msg.key.remoteJid) return;
    const remoteJid = msg.key.remoteJid;
    const isGroup = remoteJid.endsWith("@g.us");

    const text = extractText(msg);
    if (!text) return;

    const ctx: RuleContext = {
        channel: isGroup ? "group" : "private",
        sender: msg.key.participant ?? remoteJid,
        text
    };

    const actions = evaluateRules(ctx);
    for (const a of actions){
        if (a.drop) return;
        for (const jid of a.forward ?? []) {
            appLogger.debug(`Enqueuing ${text} to ${jid}`);
            enqueue({
                maxRetries: 3,
                fn: async () => {
                    await sock.sendMessage(jid, { text: text });
                    appLogger.debug(`Dequeued and sent ${text} to ${jid}`);
                }
            });
        }
    }
});

