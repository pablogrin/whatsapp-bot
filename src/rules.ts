import fs from "fs";
import yaml from "js-yaml";
import {Rule, RuleFile, RuleContext, RuleAction} from "./types.js";
import { evalExpr } from "./utils.js";
import { appLogger } from "./logger.js";

let RULES: Rule[] = [];

export function loadRules() {
    const raw = fs.readFileSync("rules.yaml", "utf8");
    const parsed = yaml.load(raw) as RuleFile;

    if (!parsed?.rules) {
        appLogger.error("Missing rules in rules.yaml");
        throw new Error("Missing rules in rules.yaml");
    }

    RULES = parsed.rules.sort((a, b) => a.priority - b.priority);
    appLogger.info(`Loaded ${RULES.length} rules`);
}

export function evaluateRules(ctx: RuleContext): RuleAction[] {
    return RULES
        .filter(rule => matches(rule.when, ctx))
        .flatMap(rule => {
            appLogger.debug(`Matched rule ${rule.name}`);
            return rule.actions;
        });
}


function matches(when: Rule["when"], ctx: RuleContext): boolean {
    return !(when.channel && when.channel !== ctx.channel) &&
           !(when.sender && !evalExpr(when.sender, ctx.sender)) &&
           !(when.text && !evalExpr(when.text, ctx.text))
}

