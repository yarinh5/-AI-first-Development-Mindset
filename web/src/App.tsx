import { useState } from "react";
import { CodeAnalyzer } from "./components/CodeAnalyzer";
import { CodeReview } from "./components/CodeReview";
import { FunctionSuggestor } from "./components/FunctionSuggestor";

type Tab = "analyze" | "review" | "suggest";

export default function App() {
  const [tab, setTab] = useState<Tab>("analyze");

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-slate-100">
      <header className="max-w-6xl mx-auto px-4 pt-10 pb-4">
        <div className="glass rounded-2xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary-100 flex items-center justify-center text-primary-500 font-bold">
              AI
            </div>
            <h1 className="text-xl font-semibold text-slate-800">
              AI-First Dev Assistant
            </h1>
          </div>
          <nav className="flex gap-2">
            <button
              className={`px-3 py-2 rounded-xl text-sm ${
                tab === "analyze"
                  ? "bg-primary-500 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
              onClick={() => setTab("analyze")}
            >
              ניתוח קוד
            </button>
            <button
              className={`px-3 py-2 rounded-xl text-sm ${
                tab === "review"
                  ? "bg-primary-500 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
              onClick={() => setTab("review")}
            >
              Code Review
            </button>
            <button
              className={`px-3 py-2 rounded-xl text-sm ${
                tab === "suggest"
                  ? "bg-primary-500 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
              onClick={() => setTab("suggest")}
            >
              הצעת פונקציה
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-10">
        <div className="glass rounded-2xl p-6">
          {tab === "analyze" && <CodeAnalyzer />}
          {tab === "review" && <CodeReview />}
          {tab === "suggest" && <FunctionSuggestor />}
        </div>
      </main>
    </div>
  );
}


