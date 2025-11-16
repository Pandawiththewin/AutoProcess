"use client";

import React, { useState } from "react";

type AgentStepType = "INFO" | "DECISION" | "PAYMENT" | "ERROR";

interface AgentStep {
  stepType: AgentStepType;
  description: string;
  data?: any;
}

interface Product {
  id: string;
  name: string;
  store: string;
  price: number;
  rating: number;
  url: string;
}

interface AgentResult {
  success: boolean;
  steps: AgentStep[];
  chosenProduct?: Product;
  total?: number;
  locusIntent?: any;
  order?: any;
  error?: string;
}

export default function Page() {
  const [query, setQuery] = useState("AirPods Pro");
  const [minRating, setMinRating] = useState<number>(4.5);
  const [maxBudget, setMaxBudget] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentResult | null>(null);

  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

  async function runAgent(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const body: any = {
        query,
        minRating
      };
      if (maxBudget !== "") {
        body.maxBudget = maxBudget;
      }
      const res = await fetch(`${backendUrl}/api/agent/autobuy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = (await res.json()) as AgentResult;
      if (!res.ok || data.success === false) {
        setError(data.error || "Agent reported failure.");
      }
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError("Network error while calling backend.");
    } finally {
      setLoading(false);
    }
  }

  function stepBadge(step: AgentStep) {
    const base = "badge ";
    switch (step.stepType) {
      case "INFO":
        return <span className={base + "badge-info"}>Info</span>;
      case "DECISION":
        return <span className={base + "badge-decision"}>Decision</span>;
      case "PAYMENT":
        return <span className={base + "badge-payment"}>Payment</span>;
      case "ERROR":
        return <span className={base + "badge-error"}>Error</span>;
      default:
        return <span className={base}>Step</span>;
    }
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">
          AutoShopper Lite – Locus Agentic Shopper
        </h1>
        <p className="text-slate-300 max-w-2xl text-sm">
          Type a product name and constraints. The agent searches a multi-store
          catalog (simulating online search), filters by rating and budget,
          picks the best deal, then uses a Locus server wallet to pay for it.
          You get a transparent step-by-step execution trace.
        </p>
      </header>

      <section className="card space-y-4">
        <h2 className="text-lg font-semibold">Search & Buy Automatically</h2>
        <form className="space-y-4" onSubmit={runAgent}>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-200">
              Product name
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., AirPods Pro"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Minimum Rating (0–5)
              </label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.1}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={minRating}
                onChange={(e) =>
                  setMinRating(parseFloat(e.target.value) || 0)
                }
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Max Budget (USDC, optional)
              </label>
              <input
                type="number"
                min={0.01}
                step={0.5}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={maxBudget}
                onChange={(e) => {
                  const val = e.target.value;
                  setMaxBudget(val === "" ? "" : parseFloat(val) || 0);
                }}
                placeholder="e.g., 250"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Running agent..." : "Find Best Deal & Pay with Locus"}
          </button>
        </form>
      </section>

      {error && (
        <section className="card border-rose-800/60 bg-rose-950/40">
          <h2 className="text-lg font-semibold text-rose-200">Error</h2>
          <p className="text-sm text-rose-100">{error}</p>
        </section>
      )}

      {result && (
        <section className="card space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Agent Result</h2>
              {typeof result.total === "number" && (
                <p className="text-sm text-slate-300">
                  Final purchase total:{" "}
                  <span className="font-mono">
                    {result.total.toFixed(2)} USDC
                  </span>
                </p>
              )}
            </div>
            <div>
              <span
                className={
                  "inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold " +
                  (result.success
                    ? "bg-emerald-600/20 text-emerald-300"
                    : "bg-rose-700/20 text-rose-200")
                }
              >
                {result.success ? "Success" : "Failed"}
              </span>
            </div>
          </div>

          {result.chosenProduct && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Chosen Product
              </h3>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{result.chosenProduct.name}</p>
                    <p className="text-xs text-slate-400">
                      Store: {result.chosenProduct.store}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-mono">
                      {result.chosenProduct.price.toFixed(2)} USDC
                    </p>
                    <p className="text-amber-300">
                      ⭐ {result.chosenProduct.rating.toFixed(1)}
                    </p>
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-blue-300">
                  <a
                    href={result.chosenProduct.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on {result.chosenProduct.store}
                  </a>
                </p>
              </div>
            </div>
          )}

          {result.locusIntent && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Locus Payment Intent
              </h3>
              <pre className="max-h-64 overflow-auto rounded-xl bg-slate-950/80 p-3 text-xs text-slate-100 border border-slate-800">
                {JSON.stringify(result.locusIntent, null, 2)}
              </pre>
            </div>
          )}

          {result.order && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Simulated Order
              </h3>
              <pre className="max-h-64 overflow-auto rounded-xl bg-slate-950/80 p-3 text-xs text-slate-100 border border-slate-800">
                {JSON.stringify(result.order, null, 2)}
              </pre>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Execution Timeline
            </h3>
            <div className="space-y-3">
              {result.steps.map((step, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="mt-1 flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-slate-400" />
                    {idx < result.steps.length - 1 && (
                      <div className="h-full w-px bg-slate-700" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1 rounded-xl bg-slate-900/60 px-3 py-2 border border-slate-800">
                    <div className="flex items-center justify-between gap-3">
                      {stepBadge(step)}
                    </div>
                    <p className="text-xs text-slate-100">{step.description}</p>

                    {step.data && (
                      <details className="text-[11px] text-slate-300">
                        <summary className="cursor-pointer text-slate-400">
                          Details
                        </summary>
                        <pre className="mt-1 max-h-40 overflow-auto rounded bg-slate-950/80 p-2 text-[10px] border border-slate-800">
                          {JSON.stringify(step.data, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
