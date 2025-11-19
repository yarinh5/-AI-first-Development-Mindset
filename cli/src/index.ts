#!/usr/bin/env node
import { Command } from "commander";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import OpenAI from "openai";
import { spawnSync } from "child_process";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

function getClient(): OpenAI {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    // eslint-disable-next-line no-console
    console.error("Missing OPENAI_API_KEY in environment");
    process.exit(1);
  }
  return new OpenAI({ apiKey: key });
}

async function analyzeCode(code: string, language?: string): Promise<string> {
  const client = getClient();
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.3,
    messages: [
      {
        role: "system",
        content:
          "You are a senior code reviewer. Provide a concise summary and actionable improvements."
      },
      {
        role: "user",
        content:
          `Language: ${language || "unknown"}\n` +
          "Please summarize the following code and suggest improvements.\n\n" +
          "Return sections:\n" +
          "Summary:\n" +
          "Suggestions:\n\n" +
          "Code:\n" +
          "```" +
          `\n${code}\n` +
          "```"
      }
    ]
  });
  return completion.choices[0]?.message?.content || "";
}

async function reviewDiffOrCode(
  input: { diff?: string; code?: string; context?: string }
): Promise<string> {
  const client = getClient();
  const content =
    (input.context ? `Context:\n${input.context}\n\n` : "") +
    (input.diff
      ? `Review the following Git diff focusing on correctness, security, readability, performance.\n\nDiff:\n\`\`\`diff\n${input.diff}\n\`\`\``
      : `Review the following code focusing on correctness, security, readability, performance.\n\nCode:\n\`\`\`\n${input.code}\n\`\`\``);
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "You are a strict code reviewer. Be concise and prioritize high-impact issues. Include quick fixes when possible."
      },
      { role: "user", content }
    ]
  });
  return completion.choices[0]?.message?.content || "";
}

async function suggestFunction(
  description: string,
  language?: string
): Promise<string> {
  const client = getClient();
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.5,
    messages: [
      {
        role: "system",
        content:
          "You generate function skeletons. Return only code in a single block; include parameter and return types if the language supports them."
      },
      {
        role: "user",
        content:
          `Language: ${language || "ts"}\n` +
          "Create a single function that fulfills this description.\n" +
          "Return only the function code, no extra commentary.\n" +
          `Description: ${description}`
      }
    ]
  });
  return completion.choices[0]?.message?.content || "";
}

function readStdinSync(): string {
  const fd = fs.openSync(0, "rs");
  const buf = Buffer.alloc(1024 * 1024);
  const read = fs.readSync(fd, buf, 0, buf.length, null);
  fs.closeSync(fd);
  return buf.toString("utf8", 0, read);
}

const program = new Command();
program.name("ai-dev").description("AI-First Dev Assistant CLI");

program
  .command("analyze")
  .description("Analyze code for summary and improvements")
  .option("-f, --file <path>", "Path to code file")
  .option("-l, --language <lang>", "Language hint (ts/js/py/...)")
  .action(async (opts) => {
    const file = opts.file as string | undefined;
    const language = opts.language as string | undefined;
    let code = "";
    if (file) {
      code = fs.readFileSync(path.resolve(file), "utf8");
    } else {
      const stdin = readStdinSync();
      code = stdin.trim();
    }
    const out = await analyzeCode(code, language);
    // eslint-disable-next-line no-console
    console.log(out);
  });

program
  .command("review")
  .description("Review a diff (default: git diff) or a code file")
  .option("--diff", "Use current git diff")
  .option("-f, --file <path>", "Path to code file for review")
  .option("-c, --context <text>", "Optional business/technical context")
  .action(async (opts) => {
    const useDiff = !!opts.diff;
    const context = opts.context as string | undefined;
    const file = opts.file as string | undefined;
    let diff: string | undefined;
    let code: string | undefined;
    if (useDiff) {
      const r = spawnSync("git", ["diff"], { encoding: "utf8" });
      diff = r.stdout;
    } else if (file) {
      code = fs.readFileSync(path.resolve(file), "utf8");
    } else {
      const stdin = readStdinSync();
      if (stdin.startsWith("diff --git") || stdin.includes("\n@@")) {
        diff = stdin;
      } else {
        code = stdin;
      }
    }
    const out = await reviewDiffOrCode({ diff, code, context });
    // eslint-disable-next-line no-console
    console.log(out);
  });

program
  .command("suggest")
  .description("Suggest a function from a natural language description")
  .option("-d, --description <text>", "Function description")
  .option("-l, --language <lang>", "Language (ts/js/py/go/java)")
  .action(async (opts) => {
    const description = (opts.description as string | undefined) || "";
    const language = (opts.language as string | undefined) || "ts";
    const out = await suggestFunction(description, language);
    // eslint-disable-next-line no-console
    console.log(out);
  });

program.parseAsync(process.argv);


