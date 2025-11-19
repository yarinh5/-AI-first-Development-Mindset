import { useState } from "react";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:5050";

export function CodeAnalyzer() {
  const [code, setCode] = useState<string>("");
  const [language, setLanguage] = useState<string>("ts");
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<string>("");
  const disabled = !code || loading;

  const analyze = async () => {
    try {
      setLoading(true);
      setResult("");
      const res = await fetch(`${API_BASE}/api/analyze-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language })
      });
      const json = await res.json();
      setResult(json.resultText || "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-100"
        >
          <option value="ts">TypeScript</option>
          <option value="js">JavaScript</option>
          <option value="py">Python</option>
          <option value="go">Go</option>
          <option value="java">Java</option>
        </select>
        <button
          className={`px-4 py-2 rounded-xl text-white ${
            disabled ? "bg-slate-300" : "bg-primary-500"
          }`}
          onClick={analyze}
          disabled={disabled}
        >
          {loading ? "מנתח..." : "ניתוח קוד"}
        </button>
      </div>
      <textarea
        className="w-full min-h-[180px] rounded-xl bg-white border border-slate-200 p-3 font-mono text-sm"
        placeholder="הדבק כאן קוד לניתוח..."
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      {result && (
        <pre className="whitespace-pre-wrap bg-slate-50 rounded-xl p-4 text-sm">
          {result}
        </pre>
      )}
    </div>
  );
}


