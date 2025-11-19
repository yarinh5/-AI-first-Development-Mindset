/* eslint-disable no-console */
// PR Review script for GitHub Actions
// Requires env: GITHUB_TOKEN, OPENAI_API_KEY
// Reads PR info from GITHUB_EVENT_PATH
import fs from "fs";

async function run() {
  const token = process.env.GITHUB_TOKEN;
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!token) {
    console.error("Missing GITHUB_TOKEN");
    process.exit(1);
  }
  if (!openaiKey) {
    console.error("Missing OPENAI_API_KEY");
    process.exit(1);
  }
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!eventPath || !fs.existsSync(eventPath)) {
    console.error("Missing GITHUB_EVENT_PATH");
    process.exit(1);
  }
  const event = JSON.parse(fs.readFileSync(eventPath, "utf8"));
  const repo = process.env.GITHUB_REPOSITORY;
  const [owner, repoName] = (repo || "").split("/");
  const prNumber = event.pull_request?.number;
  if (!owner || !repoName || !prNumber) {
    console.error("Cannot determine owner/repo/prNumber");
    process.exit(1);
  }

  // Get diff
  const diffRes = await fetch(
    `https://api.github.com/repos/${owner}/${repoName}/pulls/${prNumber}`,
    {
      headers: {
        Accept: "application/vnd.github.v3.diff",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28"
      }
    }
  );
  if (!diffRes.ok) {
    console.error("Failed to fetch PR diff", diffRes.status);
    process.exit(1);
  }
  const diffText = await diffRes.text();

  // Call OpenAI
  const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openaiKey}`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a strict code reviewer. Be concise and prioritize high-impact issues. Include quick fixes when possible."
        },
        {
          role: "user",
          content:
            "Review the following GitHub Pull Request diff and produce a concise review. " +
            "Highlight correctness issues, security risks, performance concerns, " +
            "and readability/maintainability improvements. Include suggested changes when possible.\n\n" +
            "Diff:\n```diff\n" +
            diffText +
            "\n```"
        }
      ]
    })
  });
  if (!openaiRes.ok) {
    console.error("OpenAI API error", openaiRes.status);
    const txt = await openaiRes.text();
    console.error(txt);
    process.exit(1);
  }
  const openaiJson = await openaiRes.json();
  const reviewBody =
    openaiJson.choices?.[0]?.message?.content ||
    "Automated review did not return content.";

  // Post a PR comment
  const commentRes = await fetch(
    `https://api.github.com/repos/${owner}/${repoName}/issues/${prNumber}/comments`,
    {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28"
      },
      body: JSON.stringify({
        body:
          "🤖 AI-First Dev Assistant – Automated Review:\n\n" +
          reviewBody
      })
    }
  );
  if (!commentRes.ok) {
    console.error("Failed to post PR comment", commentRes.status);
    const txt = await commentRes.text();
    console.error(txt);
    process.exit(1);
  }
  console.log("Posted AI review comment successfully.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});


