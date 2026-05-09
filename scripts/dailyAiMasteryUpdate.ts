import { notifyOwner } from "../server/_core/notification";

const DAILY_PROMPT = [
  "Review yesterday's win and one blocker.",
  "Pick exactly one AI skill to improve today.",
  "Define a 45-minute focused practice sprint.",
  "Ship one concrete output before end of day (note, snippet, mini demo, or test).",
  "Write tomorrow's first action before you log off.",
].join("\n");

const getTodayLabel = (): string => {
  const formatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeZone: process.env.DAILY_UPDATE_TZ ?? "America/New_York",
  });
  return formatter.format(new Date());
};

const buildMessage = (): { title: string; content: string } => {
  const dateLabel = getTodayLabel();

  return {
    title: `Daily AI Mastery Update — ${dateLabel}`,
    content: `${DAILY_PROMPT}\n\nToday's next step: Reply with the single highest-impact task you will finish today.`,
  };
};

async function main(): Promise<void> {
  const payload = buildMessage();
  const success = await notifyOwner(payload);

  if (!success) {
    console.error("Daily AI mastery update was not delivered.");
    process.exitCode = 1;
    return;
  }

  console.log("Daily AI mastery update sent.");
}

main().catch((error) => {
  console.error("Failed to run daily AI mastery update automation.", error);
  process.exitCode = 1;
});
