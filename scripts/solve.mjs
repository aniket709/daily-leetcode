import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const SYSTEM_PROMPT = `You are solving a LeetCode problem. Respond with ONLY valid JSON, no markdown
fences, no preamble, in exactly this shape:

{
  "solution_code": "<complete Python 3 solution, using the provided starter code's class/method signature exactly>",
  "approach_summary": "<2-4 sentence plain-English explanation of the approach>",
  "time_complexity": "<big-O, e.g. O(n)>",
  "space_complexity": "<big-O, e.g. O(1)>"
}

The solution_code must be complete, runnable Python 3 that matches the given starter code's
class and method signature exactly. Do not include the problem statement or comments explaining
every line -- keep comments minimal and only where genuinely useful.`;

export async function solveProblem(problem) {
  const userPrompt = `
Problem: ${problem.title} (${problem.difficulty})
Topics: ${problem.topics.join(", ")}
Link: ${problem.link}

${problem.contentText}

Starter code:
${problem.starterCode ?? "(no Python starter code available -- write a complete solution with a reasonable class/function signature)"}
`.trim();

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock) throw new Error("No text response from model");

  let parsed;
  try {
    parsed = JSON.parse(textBlock.text);
  } catch (err) {
    throw new Error(`Failed to parse model response as JSON: ${textBlock.text.slice(0, 300)}`);
  }

  return parsed;
}



// import OpenAI from "openai";

// const client = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// const SYSTEM_PROMPT = `You are solving a LeetCode problem.

// Respond with ONLY valid JSON.
// Do NOT use markdown.
// Do NOT wrap the response inside \`\`\`.
// Do NOT add any extra explanation.

// Return exactly this JSON format:

// {
//   "solution_code": "<complete C++ solution using the provided starter code's class/method signature exactly>",
//   "approach_summary": "<2-4 sentence plain-English explanation>",
//   "time_complexity": "<Big O>",
//   "space_complexity": "<Big O>"
// }

// Rules:
// - The solution_code must be valid C++17.
// - Follow the provided starter code exactly.
// - Do not change the class name or function signature.
// - Keep comments minimal.
// - Output ONLY JSON.
// `;

// export async function solveProblem(problem) {
//   const userPrompt = `
// Problem: ${problem.title} (${problem.difficulty})
// Topics: ${problem.topics.join(", ")}

// Link:
// ${problem.link}

// Problem Statement:
// ${problem.contentText}

// Starter Code:
// ${
//   problem.starterCode ??
//   "(No C++ starter code available. Write a complete C++ solution using the standard LeetCode format.)"
// }
// `.trim();

//   const response = await client.responses.create({
//     model: "gpt-5.5",
//     input: [
//       {
//         role: "system",
//         content: SYSTEM_PROMPT,
//       },
//       {
//         role: "user",
//         content: userPrompt,
//       },
//     ],
//     max_output_tokens: 1800,
//   });

//   const text = response.output_text;

//   let parsed;

//   try {
//     parsed = JSON.parse(text);
//   } catch (err) {
//     throw new Error(
//       `Failed to parse model response as JSON:\n${text.slice(0, 300)}`
//     );
//   }

//   return parsed;
// }