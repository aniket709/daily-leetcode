import { htmlToText } from "html-to-text";

const LEETCODE_GRAPHQL = "https://leetcode.com/graphql";

const QUERY = `
  query questionOfToday {
    activeDailyCodingChallengeQuestion {
      date
      link
      question {
        questionId
        title
        titleSlug
        difficulty
        content
        exampleTestcases
        topicTags { name }
        codeSnippets { langSlug code }
      }
    }
  }
`;

/**
 * Fetches LeetCode's official "Problem of the Day".
 * Returns a plain object with everything needed to build a prompt and
 * write a solution file. Throws if the request fails, so the workflow
 * fails loudly instead of silently committing garbage.
 */
export async function fetchDailyChallenge() {
  const res = await fetch(LEETCODE_GRAPHQL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // LeetCode's public endpoint expects a browser-like origin/referer,
      // otherwise some requests get rejected.
      Referer: "https://leetcode.com",
      Origin: "https://leetcode.com",
    },
    body: JSON.stringify({ query: QUERY, operationName: "questionOfToday" }),
  });

  if (!res.ok) {
    throw new Error(`LeetCode API request failed: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  const daily = json?.data?.activeDailyCodingChallengeQuestion;

  if (!daily) {
    throw new Error("Unexpected response shape from LeetCode API");
  }

  const q = daily.question;
  const pythonSnippet = q.codeSnippets?.find((s) => s.langSlug === "python3");

  return {
    date: daily.date,
    link: `https://leetcode.com${daily.link}`,
    questionId: q.questionId,
    title: q.title,
    titleSlug: q.titleSlug,
    difficulty: q.difficulty,
    topics: q.topicTags.map((t) => t.name),
    contentText: htmlToText(q.content, { wordwrap: false }),
    exampleTestcases: q.exampleTestcases,
    starterCode: pythonSnippet?.code ?? null,
  };
}
