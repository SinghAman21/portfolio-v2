"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const signals = [
  { label: "Durable session", detail: "refresh / reopen", tone: "emerald" },
  { label: "Device evidence", detail: "component match", tone: "sky" },
  { label: "Network context", detail: "derived, not raw IP", tone: "violet" },
];

/** A compact visual summary of the article's evidence-to-review boundary. */
export default function AbuseControlFlow() {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const flow = gsap.timeline({ repeat: -1, repeatDelay: 1.1 });
      timeline.current = flow;

      flow
        .set(".flow-dot", { autoAlpha: 0, scale: 0 })
        .set(".flow-line", { strokeDashoffset: 110 })
        .set(".flow-state", { autoAlpha: 0, y: 5 })
        .to(".signal-card", { y: -3, duration: 0.28, stagger: 0.11, ease: "power2.out" })
        .to(".signal-card", { y: 0, duration: 0.28, stagger: 0.08, ease: "power2.in" }, "+=0.1")
        .to(".flow-line", { strokeDashoffset: 0, duration: 0.55, stagger: 0.14, ease: "power1.inOut" }, "-=0.18")
        .to(".flow-dot", { autoAlpha: 1, scale: 1, duration: 0.15, stagger: 0.14, ease: "back.out(2)" }, "<0.1")
        .to(".cluster-core", { scale: 1.06, duration: 0.28, ease: "power2.out" })
        .to(".cluster-core", { scale: 1, duration: 0.34, ease: "elastic.out(1, 0.45)" })
        .to(".score-fill", { width: "74%", duration: 0.65, ease: "power2.out" }, "-=0.08")
        .to(".score-number", { textContent: "74", duration: 0.65, snap: { textContent: 1 }, ease: "power2.out" }, "<")
        .to(".flow-state", { autoAlpha: 1, y: 0, duration: 0.32, stagger: 0.16, ease: "power2.out" }, "+=0.08")
        .to({}, { duration: 1.8 });
    },
    { scope: root },
  );

  const replay = contextSafe(() => timeline.current?.restart());

  return (
    <figure
      ref={root}
      className="not-prose my-8 overflow-hidden rounded-2xl border border-gray-200 bg-[#fbfbfa] p-4 shadow-sm dark:border-neutral-800 dark:bg-[#121211] sm:p-6"
      aria-labelledby="abuse-flow-title"
      aria-describedby="abuse-flow-caption"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
            Evidence flow
          </p>
          <h3 id="abuse-flow-title" className="mt-1 text-base font-medium text-gray-900 dark:text-neutral-100">
            Evidence can suggest a link. A person approves the action.
          </h3>
        </div>
        <button
          type="button"
          onClick={replay}
          className="shrink-0 rounded-full border border-gray-300 px-3 py-1.5 text-xs text-gray-700 transition-colors hover:border-gray-500 hover:text-gray-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
        >
          Replay
        </button>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="space-y-2">
          {signals.map((signal) => (
            <div key={signal.label} className="signal-card flex items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
              <span className="text-sm text-gray-800 dark:text-neutral-200">{signal.label}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${signal.tone === "emerald" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : signal.tone === "sky" ? "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300" : "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"}`}>
                {signal.detail}
              </span>
            </div>
          ))}
        </div>

        <div className="relative mx-auto h-28 w-32 md:h-48 md:w-40" aria-hidden="true">
          <svg viewBox="0 0 160 192" className="absolute inset-0 h-full w-full overflow-visible">
            <path className="flow-line" d="M4 35 C55 35 57 88 80 96" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="110" opacity="0.35" />
            <path className="flow-line" d="M4 96 H80" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="110" opacity="0.35" />
            <path className="flow-line" d="M4 157 C55 157 57 104 80 96" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="110" opacity="0.35" />
            <circle className="flow-dot" cx="72" cy="88" r="3.5" fill="#059669" />
            <circle className="flow-dot" cx="72" cy="96" r="3.5" fill="#0284c7" />
            <circle className="flow-dot" cx="72" cy="104" r="3.5" fill="#7c3aed" />
          </svg>
          <div className="cluster-core absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-emerald-200 bg-emerald-50 text-center shadow-sm dark:border-emerald-900/80 dark:bg-emerald-950/40">
            <span className="text-[11px] leading-tight text-emerald-800 dark:text-emerald-200">device<br />cluster</span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-gray-800 dark:text-neutral-200">Review candidate</p>
            <span className="text-xs text-gray-500 dark:text-neutral-500">not a ban</span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="score-number tabular-nums text-3xl font-medium text-gray-900 dark:text-white">0</span>
            <span className="mb-1 text-xs text-gray-500">evidence score</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-neutral-800">
            <div className="score-fill h-full w-0 rounded-full bg-emerald-500" />
          </div>
          <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-xs dark:border-neutral-800">
            <p className="flow-state text-gray-600 dark:text-neutral-400">01. Candidate records the contributing evidence.</p>
            <p className="flow-state text-gray-600 dark:text-neutral-400">02. Moderator reviews false-positive risk.</p>
            <p className="flow-state font-medium text-emerald-700 dark:text-emerald-400">03. A scoped action is chosen only after review.</p>
          </div>
        </div>
      </div>

      <figcaption id="abuse-flow-caption" className="mt-5 border-t border-gray-200 pt-4 text-xs leading-relaxed text-gray-600 dark:border-neutral-800 dark:text-neutral-400">
        The score is an explainable review aid: device, network, behaviour, and location evidence can make a candidate stronger, but none silently merges profiles or extends a ban.
      </figcaption>
    </figure>
  );
}
