import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, Server, Layers, Shield, Database, Cpu } from 'lucide-react';

type DiagramMode = 'today' | 'target';

export const ArchitectureShiftDiagram: React.FC = () => {
  const [mode, setMode] = useState<DiagramMode>('target');

  return (
    <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-semibold text-emerald-800">
            System Topology · Authority Shift
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
            Where Execution Authority Lives
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Compare Five Signets’ current single-node prototype against the target multi-region authoritative
            architecture. The same pure RulesEngine moves behind the server boundary without a rewrite.
          </p>
        </div>

        {/* Interactive Mode Toggle */}
        <div
          className="inline-flex items-center p-1 rounded-lg bg-stone-100 border border-stone-200 shrink-0"
          role="tablist"
          aria-label="Architecture topology view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'today'}
            onClick={() => setMode('today')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'today'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Today (Prototype)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'target'}
            onClick={() => setMode('target')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'target'
                ? 'bg-emerald-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Target (100K–1M MAU)
          </button>
        </div>
      </div>

      {mode === 'today' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-3">
            {/* Client Node */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-stone-800">
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-amber-700 shrink-0" />
                  Browser Client
                </span>
                <span className="font-mono-nums text-[11px] text-amber-800">Authoritative</span>
              </div>
              <ul className="text-xs text-stone-600 space-y-1.5 leading-relaxed">
                <li>• React UI + visual card catalog (30 cards)</li>
                <li>• Runs pure RulesEngine locally (32 JSON defs)</li>
                <li>• Computes full duel GameState before sync</li>
              </ul>
            </div>

            <div className="flex items-center justify-center text-stone-400">
              <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" />
            </div>

            {/* Single Server Node */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-950">
                <span className="inline-flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-amber-700 shrink-0" />
                  1 Express / WS Node
                </span>
                <span className="font-mono-nums text-[11px] text-amber-800">Port 3000</span>
              </div>
              <ul className="text-xs text-stone-700 space-y-1.5 leading-relaxed">
                <li>• Checks active turn seat only on duel:sync</li>
                <li>• In-memory Maps for presence, duels &amp; puzzles</li>
                <li>• Static cipher answers hardcoded in process</li>
              </ul>
            </div>

            <div className="flex items-center justify-center text-stone-400">
              <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" />
            </div>

            {/* Storage Node */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-stone-800">
                <span className="inline-flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-sky-700 shrink-0" />
                  Firestore + Local
                </span>
                <span className="font-mono-nums text-[11px] text-stone-600">Single Tier</span>
              </div>
              <ul className="text-xs text-stone-600 space-y-1.5 leading-relaxed">
                <li>• Profiles, Dunbar pods (5/15/50/150) &amp; trades</li>
                <li>• localStorage fallbacks for offline &amp; checks</li>
                <li>• No dedicated ACID economy ledger yet</li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200/90 bg-amber-50/70 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Why this cannot ship ranked TCG scale:</strong> Restarting the single Node process drops every
              live room, multiple replicas cannot share in-memory Maps, and trusting client-computed duel state leaves
              competitive play open to tampering.
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-3.5 items-stretch">
            {/* Column 1: Clients */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-900 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-stone-700 shrink-0" />
                  Web &amp; Mobile Clients
                </div>
                <p className="text-[11px] text-stone-500">Thin prediction · Zero authority</p>
                <ul className="text-xs text-stone-600 space-y-1.5 leading-relaxed">
                  <li>• Send signed GameCommand intents only</li>
                  <li>• Receive filtered state deltas (hidden deck safe)</li>
                  <li>• Optimistic UI preview reconciled with server</li>
                </ul>
              </div>
              <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-600 font-mono-nums">
                Hash check per turn
              </div>
            </div>

            {/* Column 2: Edge / CDN / Live-Ops */}
            <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-sky-950 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-sky-700 shrink-0" />
                  Edge Gateway &amp; CDN
                </div>
                <p className="text-[11px] text-sky-800">Versioned content · Instant flags</p>
                <ul className="text-xs text-stone-700 space-y-1.5 leading-relaxed">
                  <li>• Signed immutable Set Manifests (vX.Y)</li>
                  <li>• Streaming art bundles per set (500 → 2,000+)</li>
                  <li>• Remote card ban / kill-switch flags</li>
                  <li>• Server-side pack RNG &amp; serial redemption</li>
                </ul>
              </div>
              <div className="pt-2 border-t border-sky-200 text-[11px] text-sky-900 font-mono-nums">
                &lt;60s kill-switch goal
              </div>
            </div>

            {/* Column 3: Horizontal Game Workers */}
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/65 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-emerald-950 flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-emerald-700 shrink-0" />
                  Authoritative Game Fleet
                </div>
                <p className="text-[11px] text-emerald-800">Same TS engine · Sharded rooms</p>
                <ul className="text-xs text-stone-700 space-y-1.5 leading-relaxed">
                  <li>• Runs RulesEngine.dispatch() server-side</li>
                  <li>• Composable DSL + continuous-effect layers</li>
                  <li>• Redis pub/sub routes across N replicas</li>
                  <li>• Turn-level checkpoints &amp; replay capture</li>
                </ul>
              </div>
              <div className="pt-2 border-t border-emerald-200 text-[11px] text-emerald-900 font-mono-nums">
                Multi-region · Zero-drop
              </div>
            </div>

            {/* Column 4: Data & Ledger Tier */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-900 flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-violet-700 shrink-0" />
                  Split Data &amp; Ledger Tier
                </div>
                <p className="text-[11px] text-stone-500">Right store per workload</p>
                <ul className="text-xs text-stone-600 space-y-1.5 leading-relaxed">
                  <li>• Redis KV: hot room &amp; presence state</li>
                  <li>• ACID Ledger: Wax, packs &amp; trade escrow</li>
                  <li>• Firestore: profiles &amp; 150-cap Archives</li>
                  <li>• Event Stream: replays &amp; desync telemetry</li>
                </ul>
              </div>
              <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-600 font-mono-nums">
                Idempotent writes
              </div>
            </div>
          </div>

          {/* Off-Path CI/QA Loop */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 px-4 py-3 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 leading-relaxed">
              <Shield className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Off-Path CI &amp; Balance Gate:</strong> Set JSON Schema Check → Unit &amp; Golden Replays →
                Headless Bot-vs-Bot Meta Sim (10K–100K games) → Canary Rollout with Desync Hash Alerts.
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-900 whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              One rules spec
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
