import { useState } from "react";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:5050";

export function FunctionSuggestor() {
  const [description, setDescription] = useState<string>("");
  const [language, setLanguage] = useState<string>("ts");
  const [loading, setLoading] = useState<boolean>(false);
  const [code, setCode] = useState<string>("");
  const disabled = !description || loading;

  const suggest = async () => {
    try {
      setLoading(true);
      setCode("");
      const res = await fetch(`${API_BASE}/api/suggest-function`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, language })
      });
      const json = await res.json();
      setCode(json.code || "");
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
          onClick={suggest}
          disabled={disabled}
        >
          {loading ? "מייצר..." : "צור פונקציה"}
        </button>
      </div>
      <input
        className="w-full rounded-xl bg-white border border-slate-200 p-3 text-sm"
        placeholder="תיאור קצר של הפרוצדורה/הפונקציה..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      {code && (
        <pre className="whitespace-pre-wrap bg-slate-50 rounded-xl p-4 text-sm">
          {code}
        </pre>
      )}
    </div>
  );
}


