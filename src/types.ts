export type Channel = "group" | "private";

export interface RuleWhen {
    channel?: Channel;
    sender?: string;
    text?: string;
}

export interface RuleAction {
    drop?: boolean;
    rewrite?: boolean;
    forward?: string[];
}

export interface Rule {
    name: string;
    priority: number;
    when: RuleWhen;
    actions: RuleAction[];
}

export interface RuleFile {
    rules: Rule[];
}

export interface RuleContext {
    channel: Channel;
    sender: string;
    text: string;
}
