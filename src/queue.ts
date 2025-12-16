import {appLogger} from "./logger.js";

type Job = {
    fn: () => Promise<void>;
    attempts: number;
    maxRetries: number;
};

const queue: Job[] = [];
let processing = false;

export function enqueue(job: Omit<Job, "attempts">) {
    queue.push({ ...job, attempts: 0 });
    void processQueue();
}

async function processQueue() {
    if (processing) return;
    processing = true;

    while (queue.length) {
        const job = queue.shift()!;
        try {
            await job.fn();
            await sleep(humanDelay());
        } catch {
            job.attempts++;
            if (job.attempts <= job.maxRetries) {
                await sleep(backoff(job.attempts));
                queue.unshift(job);
            } else {
                appLogger.error("Dropped message after retries");
            }
        }
    }

    processing = false;
}

function backoff(attempt: number) {
    return Math.min(30000, 1000 * 2 ** attempt) + Math.random() * 1000;
}

function humanDelay() {
    return 800 + Math.random() * 1200;
}

function sleep(ms: number) {
    return new Promise<void>(r => setTimeout(r, ms));
}
