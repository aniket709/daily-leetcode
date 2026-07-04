import { fetchDailyChallenge } from "./fetchDaily.mjs";
import { solveProblem } from "./solve.mjs";
import { writeSolutionFile, appendHistory, loadHistory } from "./storage.mjs";
import { updateReadme } from "./updateReadme.mjs";

async function main() {
  console.log("Fetching today's LeetCode daily challenge...");
  const problem = await fetchDailyChallenge();
  console.log(`Today: ${problem.title} (${problem.difficulty}) — ${problem.link}`);

  const existingHistory = await loadHistory();
  const alreadySolved = existingHistory.entries.some((e) => e.date === problem.date);
  if (alreadySolved) {
    console.log("Already solved today's problem — nothing to do.");
    return;
  }

  console.log("Requesting a solution from the model...");
  const solution = await solveProblem(problem);

  console.log("Writing solution file...");
  const relativeFilePath = await writeSolutionFile(problem, solution);

  console.log("Updating history and README...");
  const history = await appendHistory(problem, relativeFilePath);
  await updateReadme(history);

  console.log(`Done. Wrote ${relativeFilePath}`);
}

main().catch((err) => {
  console.error("daily-leetcode run failed:", err);
  process.exit(1);
});
