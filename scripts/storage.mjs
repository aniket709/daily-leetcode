import fs from "node:fs/promises";
import path from "node:path";

const SOLUTIONS_DIR = path.join(process.cwd(), "solutions");
const HISTORY_PATH = path.join(process.cwd(), "data", "history.json");

function slugForFilename(problem) {
  return `${problem.date}-${problem.titleSlug}.py`;
}

export async function writeSolutionFile(problem, solution) {
  await fs.mkdir(SOLUTIONS_DIR, { recursive: true });

  const filename = slugForFilename(problem);
  const filepath = path.join(SOLUTIONS_DIR, filename);

  const fileContent = `"""
${problem.title} (${problem.difficulty})
${problem.link}

Approach:
${solution.approach_summary}

Time complexity:  ${solution.time_complexity}
Space complexity: ${solution.space_complexity}
"""

${solution.solution_code}
`;

  await fs.writeFile(filepath, fileContent, "utf-8");
  return path.join("solutions", filename);
}

export async function loadHistory() {
  try {
    const raw = await fs.readFile(HISTORY_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { entries: [] };
  }
}

export async function appendHistory(problem, relativeFilePath) {
  const history = await loadHistory();

  // Avoid duplicate entries if the workflow is re-run for the same day.
  const alreadyLogged = history.entries.some((e) => e.date === problem.date);
  if (!alreadyLogged) {
    history.entries.push({
      date: problem.date,
      title: problem.title,
      difficulty: problem.difficulty,
      link: problem.link,
      file: relativeFilePath,
    });
  }

  await fs.mkdir(path.dirname(HISTORY_PATH), { recursive: true });
  await fs.writeFile(HISTORY_PATH, JSON.stringify(history, null, 2), "utf-8");
  return history;
}
