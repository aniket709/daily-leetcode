import fs from "node:fs/promises";
import path from "node:path";

const README_PATH = path.join(process.cwd(), "README.md");
const START_MARKER = "<!-- STATS:START -->";
const END_MARKER = "<!-- STATS:END -->";

function calculateStreak(entries) {
  if (entries.length === 0) return 0;

  const dates = new Set(entries.map((e) => e.date));
  let streak = 0;
  let cursor = new Date();

  // Walk backward day by day from today until we hit a day with no entry.
  // Today itself is allowed to be "missing" (workflow may not have run yet)
  // without breaking the streak, but any earlier gap breaks it.
  for (let i = 0; i < 3650; i++) {
    const iso = cursor.toISOString().slice(0, 10);
    if (dates.has(iso)) {
      streak++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function difficultyBreakdown(entries) {
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  for (const e of entries) counts[e.difficulty] = (counts[e.difficulty] ?? 0) + 1;
  return counts;
}

function buildStatsBlock(history) {
  const entries = [...history.entries].sort((a, b) => (a.date < b.date ? 1 : -1));
  const streak = calculateStreak(entries);
  const counts = difficultyBreakdown(entries);
  const total = entries.length;

  const recentRows = entries
    .slice(0, 15)
    .map((e) => `| ${e.date} | [${e.title}](${e.link}) | ${e.difficulty} | [Solution](${e.file}) |`)
    .join("\n");

  return `${START_MARKER}
## Stats

- **Current streak:** ${streak} day${streak === 1 ? "" : "s"}
- **Total solved:** ${total}
- **Breakdown:** Easy ${counts.Easy} · Medium ${counts.Medium} · Hard ${counts.Hard}

## Recent solutions

| Date | Problem | Difficulty | Solution |
|---|---|---|---|
${recentRows || "| — | — | — | — |"}
${END_MARKER}`;
}

export async function updateReadme(history) {
  let readme;
  try {
    readme = await fs.readFile(README_PATH, "utf-8");
  } catch {
    readme = `# Daily LeetCode Bot\n\n${START_MARKER}\n${END_MARKER}\n`;
  }

  const statsBlock = buildStatsBlock(history);

  if (readme.includes(START_MARKER) && readme.includes(END_MARKER)) {
    const before = readme.split(START_MARKER)[0];
    const after = readme.split(END_MARKER)[1];
    readme = `${before}${statsBlock}${after}`;
  } else {
    readme += `\n\n${statsBlock}\n`;
  }

  await fs.writeFile(README_PATH, readme, "utf-8");
}
