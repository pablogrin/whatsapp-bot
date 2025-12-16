import { proto } from "@whiskeysockets/baileys";

export function extractText(msg: proto.IWebMessageInfo): string {
    const m = msg.message;
    if (!m) return "";

    return (
        m.conversation ||
        m.extendedTextMessage?.text ||
        m.imageMessage?.caption ||
        m.videoMessage?.caption ||
        ""
    );
}

export function evalExpr(expr: string, value: string): boolean {
    const v = value.toLowerCase();

    const jsExpr = expr
        .toLowerCase()
        .replace(/\band\b/g, "&&")
        .replace(/\bor\b/g, "||")
        .replace(/\bnot\b/g, "!")
        .replace(/\b([a-z0-9_@.+-]+)\b/g, (m) => {
            if (["&&", "||", "!", "true", "false"].includes(m)) return m;
            return `v.includes("${m}")`;
        });

    try {
        return Function("v", `return ${jsExpr}`)(v);
    } catch {
        return false;
    }
}
