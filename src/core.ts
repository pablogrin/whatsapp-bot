import makeWASocket, {DisconnectReason, proto, useMultiFileAuthState} from "@whiskeysockets/baileys";
import pino from "pino";
import qrcode from "qrcode-terminal";
import {Boom} from "@hapi/boom";
import {appLogger} from "./logger.js";

export async function start(
    onMessage: (
        sock: ReturnType<typeof makeWASocket>,
        msg: proto.IWebMessageInfo
    ) => Promise<void>
) {
    const { state, saveCreds } = await useMultiFileAuthState("auth");
    const socketLogger = pino({ level: "error" });

    const sock = makeWASocket({
        auth: state,
        logger: socketLogger
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
        if (qr) {
            appLogger.info("Scan the QR code to log in");
            qrcode.generate(qr, { small: true });
        }

        if (connection === "open") {
            appLogger.info("WhatsApp connected");
        }

        if (connection === "close") {
            let reason: number | undefined;

            const err = lastDisconnect?.error;
            if (err instanceof Boom) {
                reason = err.output.statusCode;
            }

            if (reason !== DisconnectReason.loggedOut) {
                appLogger.info("Connection closed, reconnecting...");
                start(onMessage);
            } else {
                appLogger.error("Logged out. Delete auth/ and re-scan QR.");
            }
        }
    });

    sock.ev.on("messages.upsert", async ({ messages, type }) => {
        if (type !== "notify") return;
        for (const msg of messages) {
            appLogger.debug(msg)
            if (!msg.message) continue;
            await onMessage(sock, msg);
        }
    });

    return sock;
}
