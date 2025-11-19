import { useState } from "react";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:5050";

export function CodeReview() {
  const [diff, setDiff] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [context, setContext] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<string>("");

  const review = async () => {
    try {
      setLoading(true);
      setResult("");
      const res = await fetch(`${API_BASE}/api/code-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diff: diff || undefined,
          code: code || undefined,
          context: context || undefined
        })
      });
      const json = await res.json();
      setResult(json.resultText || "");
    } finally {
      setLoading(false);
    }
  };

  const disabled = loading || (!diff && !code);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm text-slate-600">
          הדביקו Git diff או קוד מלא. אפשר גם להוסיף הקשר עסקי/טכני.
        </div>
        <button
          className={`px-4 py-2 rounded-xl text-white ${
            disabled ? "bg-slate-300" : "bg-primary-500"
          }`}
          onClick={review}
          disabled={disabled}
        >
          {loading ? "סוקר..." : "הרץ Code Review"}
        </button>
      </div>

      <textarea
        className="w-full min-h-[130px] rounded-xl bg-white border border-slate-200 p-3 font-mono text-sm"
        placeholder="הדביקו כאן Git diff (אופציונלי)..."
        value={diff}
        onChange={(e) => setDiff(e.target.value)}
      />
      <textarea
        className="w-full min-h-[130px] rounded-xl bg-white border border-slate-200 p-3 font-mono text-sm"
        placeholder="או הדביקו כאן קוד לסקירה (אופציונלי)..."
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <textarea
        className="w-full min-h-[80px] rounded-xl bg-white border border-slate-200 p-3 text-sm"
        placeholder="הקשר (אופציונלי): מטרת הפיצ'ר, אילוצי ביצועים/אבטחה וכו'..."
        value={context}
        onChange={(e) => setContext(e.target.value)}
      />

      {result && (
        <pre className="whitespace-pre-wrap bg-slate-50 rounded-xl p-4 text-sm">
          {result}
        </pre>
      )}
    </div>
  );
}


