"use client";

import { useState } from "react";

const LAYOUTS = ["Hierarchical", "Flat / Horizontal", "Matrix", "Network / Holacracy"];
const SIZES = ["Startup (1-10)", "Small (11-50)", "Mid-size (51-200)", "Large (201-1000)", "Enterprise (1000+)"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (/^\|.+\|$/.test(trimmed)) return <div key={i} className="text-slate-300 text-sm font-mono overflow-x-auto my-1">{trimmed}</div>;
    if (trimmed.startsWith("```")) return <div key={i} className="bg-slate-800 rounded p-3 my-2 text-xs text-green-400 font-mono overflow-x-auto">{trimmed}</div>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [companyName, setCompanyName] = useState("");
  const [departments, setDepartments] = useState("");
  const [layout, setLayout] = useState(LAYOUTS[0]);
  const [size, setSize] = useState(SIZES[2]);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!companyName.trim() || !departments.trim()) { setError("Company name and departments are required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, departments, layout, size }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🗂️</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Org Chart Generator</h1>
            <p className="text-xs text-slate-400">Visual hierarchy · RACI matrix · DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Organization Details</h2>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Company Name</label>
            <input value={companyName} onChange={e => setCompanyName(e.target.value)}
              placeholder="Acme Corporation" className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Company Size</label>
              <select value={size} onChange={e => setSize(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                {SIZES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Layout Style</label>
              <select value={layout} onChange={e => setLayout(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                {LAYOUTS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Departments & Teams</label>
            <textarea value={departments} onChange={e => setDepartments(e.target.value)} rows={3}
              placeholder="e.g., Engineering (20), Sales (10), Marketing (5), Operations (8), Customer Success (6), Finance (4)"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-500 resize-none" />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Generating Org Chart..." : "🗂️ Generate Org Chart"}
          </button>
        </div>

        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Generated Org Chart</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-lg transition-colors">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>
        )}
      </div>
    </main>
  );
}
