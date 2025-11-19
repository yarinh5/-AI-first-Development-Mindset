import { Router } from "express";
import { getOpenAIClient } from "./openaiClient";

export const apiRouter = Router();

function isMock(): boolean {
  return process.env.MOCK_OPENAI === "1";
}

apiRouter.post("/analyze-code", async (req, res) => {
  try {
    const { code, language } = req.body as { code?: string; language?: string };
    if (!code) {
      return res.status(400).json({ error: "Missing 'code' in body" });
    }
    if (isMock()) {
      return res.json({
        resultText:
          `Summary:\n` +
          `- קובץ ${language || "unknown"} התקבל, ${Math.max(
            1,
            Math.min(9999, code.length),
          )} תווים.\n\n` +
          `Suggestions:\n` +
          `- הוסף בדיקות יחידה.\n` +
          `- שפר שמות משתנים לפירוט ברור.\n` +
          `- בדוק סיבוכיות וביצועים בנתיבים חמים.`,
      });
    }
    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "You are a senior code reviewer. Provide a concise summary and actionable improvements.",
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
            "```",
        },
      ],
    });
    const resultText = completion.choices[0]?.message?.content || "";
    return res.json({ resultText });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ error: message });
  }
});

apiRouter.post("/code-review", async (req, res) => {
  try {
    const { diff, code, context } = req.body as {
      diff?: string;
      code?: string;
      context?: string;
    };
    if (!diff && !code) {
      return res.status(400).json({ error: "Provide 'diff' or 'code' in body" });
    }
    if (isMock()) {
      const parts: string[] = [];
      if (context) parts.push("הקשר התקבל.");
      parts.push(diff ? "Diff התקבל." : "Code התקבל.");
      parts.push("בדיקות מומלצות: ESLint, יחידה, וסיכוני אבטחה נפוצים.");
      return res.json({ resultText: `Mock Review:\n- ${parts.join("\n- ")}` });
    }
    const openai = getOpenAIClient();
    const content =
      (context ? `Context:\n${context}\n\n` : "") +
      (diff
        ? `Review the following Git diff with a focus on correctness, security, readability, and performance.\n\nDiff:\n\`\`\`diff\n${diff}\n\`\`\``
        : `Review the following code with a focus on correctness, security, readability, and performance.\n\nCode:\n\`\`\`\n${code}\n\`\`\``);
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a strict code reviewer. Be concise and prioritize high-impact issues. Include quick fixes when possible.",
        },
        { role: "user", content },
      ],
    });
    const resultText = completion.choices[0]?.message?.content || "";
    return res.json({ resultText });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ error: message });
  }
});

apiRouter.post("/suggest-function", async (req, res) => {
  try {
    const { description, language } = req.body as {
      description?: string;
      language?: string;
    };
    if (!description) {
      return res.status(400).json({ error: "Missing 'description' in body" });
    }
    if (isMock()) {
      const lang = (language || "ts").toLowerCase();
      let code: string;
      if (lang === "py" || lang === "python") {
        code =
          `def generated_function(input_data):\n` +
          `    \"\"\"${description}\"\"\"\n` +
          `    if not input_data:\n` +
          `        return None\n` +
          `    return input_data\n`;
      } else if (lang === "js" || lang === "javascript") {
        code =
          `/** ${description} */\n` +
          `function generatedFunction(input) {\n` +
          `  if (input == null) return null;\n` +
          `  return input;\n` +
          `}\n` +
          `module.exports = { generatedFunction };`;
      } else if (lang === "go") {
        code =
          `// ${description}\n` +
          `package main\n\n` +
          `func GeneratedFunction(input string) string {\n` +
          `  if len(input) == 0 { return "" }\n` +
          `  return input\n` +
          `}\n`;
      } else if (lang === "java") {
        code =
          `// ${description}\n` +
          `public class Generated {\n` +
          `  public static String generatedFunction(String input) {\n` +
          `    if (input == null) return null;\n` +
          `    return input;\n` +
          `  }\n` +
          `}\n`;
      } else {
        // default TS
        code =
          `/** ${description} */\n` +
          `export function generatedFunction<T>(input: T | null | undefined): T | null {\n` +
          `  if (input == null) return null;\n` +
          `  return input;\n` +
          `}\n`;
      }
      return res.json({ code });
    }
    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.5,
      messages: [
        {
          role: "system",
          content:
            "You generate function skeletons. Return only code in a single block; include parameter and return types if the language supports them.",
        },
        {
          role: "user",
          content:
            `Language: ${language || "ts"}\n` +
            "Create a single function that fulfills this description.\n" +
            "Return only the function code, no extra commentary.\n" +
            `Description: ${description}`,
        },
      ],
    });
    const code = completion.choices[0]?.message?.content || "";
    return res.json({ code });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ error: message });
  }
});


