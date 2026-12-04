"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function useDiagram(factory: () => gsap.core.Timeline) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      factory();
    },
    { scope: root },
  );

  return root;
}

function DiagramFrame({ title, eyebrow, children, caption }: { title: string; eyebrow: string; children: ReactNode; caption: string }) {
  return (
    <figure className="not-prose my-8 overflow-hidden rounded-2xl border border-gray-200 bg-[#fbfbfa] shadow-sm dark:border-neutral-800 dark:bg-[#121211]">
      <div className="border-b border-gray-200 px-4 py-4 dark:border-neutral-800 sm:px-5">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">{eyebrow}</p>
        <h3 className="mt-1 text-sm font-medium text-gray-900 dark:text-neutral-100">{title}</h3>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
      <figcaption className="border-t border-gray-200 px-4 py-3 text-xs leading-relaxed text-gray-600 dark:border-neutral-800 dark:text-neutral-400 sm:px-5">{caption}</figcaption>
    </figure>
  );
}

const box = "rounded-xl border border-gray-200 bg-white px-3 py-3 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950";

export function SessionResilienceDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.25 })
      .set(".session-packet", { autoAlpha: 0, x: -10 })
      .set(".session-check", { autoAlpha: 0, scale: 0.7 })
      .to(".session-packet", { autoAlpha: 1, x: 0, duration: 0.42, stagger: 0.15, ease: "power2.out" })
      .to(".session-link", { scaleX: 1, duration: 0.35, stagger: 0.12, ease: "power1.out" }, "-=0.2")
      .to(".session-cluster", { scale: 1.05, duration: 0.26, ease: "power2.out" })
      .to(".session-cluster", { scale: 1, duration: 0.35, ease: "elastic.out(1, 0.5)" })
      .to(".session-check", { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(2)" })
      .to({}, { duration: 1.7 }),
  );

  return (
    <DiagramFrame eyebrow="Durable session" title="A refresh restores the same server-side enforcement target" caption="The browser presents its long-lived credential again; the server resolves the same session and cluster before allowing an action.">
      <div ref={root} className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div className={box}>
          <p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Browser</p>
          <div className="mt-2 space-y-1.5">
            <span className="session-packet block rounded bg-emerald-50 px-2 py-1 font-mono text-[10px] text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">HTTP-only token</span>
            <span className="session-packet block rounded bg-gray-50 px-2 py-1 font-mono text-[10px] text-gray-600 dark:bg-neutral-900 dark:text-neutral-400">refresh / reopen</span>
          </div>
        </div>
        <div className="session-link h-px origin-left bg-emerald-400 sm:h-0.5 sm:w-8" />
        <div className={`${box} session-cluster`}>
          <p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Server session</p>
          <p className="mt-2 font-mono text-[10px] text-gray-500">token hash → cluster_42</p>
        </div>
        <div className="session-link h-px origin-left bg-emerald-400 sm:h-0.5 sm:w-8" />
        <div className={box}>
          <p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Join / message check</p>
          <p className="mt-2 text-[10px] text-gray-500">cluster ban is evaluated</p>
          <span className="session-check mt-2 inline-flex rounded-full bg-rose-50 px-2 py-1 text-[10px] font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">restriction persists</span>
        </div>
      </div>
    </DiagramFrame>
  );
}

export function FingerprintDriftDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.4 })
      .set(".fingerprint-stable", { scale: 0.9, autoAlpha: 0.45 })
      .set(".fingerprint-volatile", { rotation: -4 })
      .set(".fingerprint-arrow", { scaleX: 0 })
      .to(".fingerprint-stable", { scale: 1, autoAlpha: 1, duration: 0.32, stagger: 0.1, ease: "back.out(1.8)" })
      .to(".fingerprint-volatile", { rotation: 4, duration: 0.42, stagger: 0.09, yoyo: true, repeat: 1, ease: "sine.inOut" }, "-=0.1")
      .to(".fingerprint-arrow", { scaleX: 1, duration: 0.36, ease: "power2.out" })
      .to(".fingerprint-review", { y: -3, duration: 0.28, yoyo: true, repeat: 1, ease: "power1.inOut" })
      .to({}, { duration: 1.6 }),
  );

  return (
    <DiagramFrame eyebrow="Fingerprint drift" title="Stable components survive; volatile components explain the change" caption="A near match produces a review candidate, not an automatic profile merge. The raw snapshot remains available to explain why it matched.">
      <div ref={root} className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="grid grid-cols-2 gap-2">
          {[["Hardware", "stable"], ["Screen", "stable"], ["GPU", "stable"], ["Fonts", "stable"], ["Browser version", "volatile"], ["Permissions", "volatile"]].map(([label, kind]) => (
            <div key={label} className={`${kind === "stable" ? "fingerprint-stable border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30" : "fingerprint-volatile border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30"} rounded-lg border px-2 py-2 text-center text-[11px] text-gray-700 dark:text-neutral-300`}>
              {label}
            </div>
          ))}
        </div>
        <div className="fingerprint-arrow h-px origin-left bg-gray-400 md:h-0.5 md:w-10" />
        <div className={`${box} fingerprint-review`}>
          <p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Component comparison</p>
          <p className="mt-2 text-2xl font-medium text-emerald-700 dark:text-emerald-400">near match</p>
          <p className="mt-1 text-[10px] text-gray-500">send evidence to review</p>
        </div>
      </div>
      <div className="mt-3 flex gap-3 text-[10px] text-gray-500 dark:text-neutral-500"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-400" />higher weight</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-amber-400" />stored, low weight</span></div>
    </DiagramFrame>
  );
}

export function NetworkPrivacyDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
      .set(".network-raw", { autoAlpha: 0, x: -8 })
      .set(".network-derived", { autoAlpha: 0, y: 8 })
      .set(".network-no-store", { autoAlpha: 0, scale: 0.8 })
      .to(".network-raw", { autoAlpha: 1, x: 0, duration: 0.35, ease: "power2.out" })
      .to(".network-raw", { color: "#b45309", duration: 0.25 }, "+=0.25")
      .to(".network-derived", { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.08, ease: "power2.out" })
      .to(".network-no-store", { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, "-=0.12")
      .to({}, { duration: 1.7 }),
  );

  return (
    <DiagramFrame eyebrow="Network privacy boundary" title="The raw address is used in memory, then discarded" caption="Persisted network evidence is derived and keyed: it supports a repeat comparison without placing the raw address in normal product tables or moderator APIs.">
      <div ref={root} className="grid gap-3 sm:grid-cols-[1.1fr_auto_1fr] sm:items-center">
        <div className={`${box} network-raw`}>
          <p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Trusted proxy header</p>
          <p className="mt-2 font-mono text-[11px] text-gray-600 dark:text-neutral-400">203.0.113.•••</p>
          <p className="mt-2 text-[10px] text-amber-700 dark:text-amber-300">memory only for lookup</p>
        </div>
        <div className="text-center text-sm text-gray-400">→</div>
        <div className="space-y-2">
          {["HMAC(exact IP)", "HMAC(/24 or /64 range)", "ASN · country · VPN feed evidence"].map((item) => <div key={item} className="network-derived rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-[10px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">{item}</div>)}
          <span className="network-no-store inline-flex rounded-full bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-600 dark:bg-neutral-800 dark:text-neutral-300">raw IP never written</span>
        </div>
      </div>
    </DiagramFrame>
  );
}

export function NetworkFeedReplicaDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
      .set(".feed-request", { x: -12, autoAlpha: 0 })
      .set(".feed-row", { autoAlpha: 0, y: 7 })
      .to(".feed-request", { x: 0, autoAlpha: 1, duration: 0.35, ease: "power2.out" })
      .to(".feed-row", { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.3, ease: "power2.out" })
      .to(".feed-observation", { borderColor: "#34d399", duration: 0.28, yoyo: true, repeat: 1 })
      .to({}, { duration: 1.7 }),
  );

  return (
    <DiagramFrame eyebrow="Versioned network feeds" title="One shared replica makes every match reproducible" caption="The application refreshes source CIDR feeds on a schedule. Observations keep the exact matching feed version and range as evidence.">
      <div ref={root} className="grid gap-3 md:grid-cols-[1fr_auto_1.2fr_auto_1fr] md:items-center">
        <div className={`${box} feed-request`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Source feeds</p><p className="mt-2 text-[10px] text-gray-500">VPN · hosting · Tor</p></div>
        <span className="text-center text-sm text-gray-400">12h</span>
        <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
          <p className="text-xs font-medium text-gray-900 dark:text-neutral-100">PostgreSQL replica</p>
          {["range  · vpn  · v2026.11", "range  · tor  · v2026.11", "range  · hosting  · v2026.11"].map((row) => <p key={row} className="feed-row mt-2 rounded bg-gray-50 px-2 py-1 font-mono text-[10px] text-gray-600 dark:bg-neutral-900 dark:text-neutral-400">{row}</p>)}
        </div>
        <span className="text-center text-sm text-gray-400">→</span>
        <div className={`${box} feed-observation`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Observation</p><p className="mt-2 text-[10px] text-gray-500">matched feed + version</p></div>
      </div>
    </DiagramFrame>
  );
}

export function ReviewScoreDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.3 })
      .set(".score-bar > span", { scaleX: 0 })
      .set(".score-result", { autoAlpha: 0, y: 6 })
      .to(".score-bar > span", { scaleX: 1, stagger: 0.13, duration: 0.45, ease: "power2.out" })
      .to(".score-result", { autoAlpha: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" })
      .to(".score-human", { scale: 1.05, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" })
      .to({}, { duration: 1.7 }),
  );

  const factors = [["Device", "60", "w-[82%]", "bg-emerald-500"], ["Network", "20", "w-[55%]", "bg-sky-500"], ["Behaviour", "15", "w-[45%]", "bg-violet-500"], ["Location", "5", "w-[25%]", "bg-amber-500"]];
  return (
    <DiagramFrame eyebrow="Capped review score" title="Evidence is grouped and limited before a human sees it" caption="The score records contributing criteria and category totals. It is a review aid, never a probability of identity and never a direct enforcement trigger.">
      <div ref={root} className="grid gap-4 md:grid-cols-[1fr_12rem] md:items-center">
        <div className="space-y-3">
          {factors.map(([label, cap, width, color]) => <div key={label}><div className="mb-1 flex justify-between text-[11px] text-gray-600 dark:text-neutral-400"><span>{label}</span><span>cap {cap}</span></div><div className="score-bar h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-neutral-800"><span className={`block h-full origin-left rounded-full ${width} ${color}`} /></div></div>)}
        </div>
        <div className={`${box} score-result`}><p className="text-[10px] uppercase tracking-wide text-gray-500">candidate record</p><p className="mt-1 text-3xl font-medium text-gray-900 dark:text-white">74</p><p className="mt-1 text-[10px] text-gray-500">with evidence log</p><div className="score-human mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2 text-[10px] font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">moderator decides</div></div>
      </div>
    </DiagramFrame>
  );
}

export function DistinctBurstDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.35 })
      .set(".burst-retry", { autoAlpha: 0, x: -10 })
      .set(".burst-unique", { autoAlpha: 0, x: -10 })
      .set(".burst-count", { scale: 0.8, autoAlpha: 0.5 })
      .to(".burst-retry", { autoAlpha: 1, x: 0, stagger: 0.1, duration: 0.25 })
      .to(".burst-unique", { autoAlpha: 1, x: 0, stagger: 0.12, duration: 0.25 }, "+=0.25")
      .to(".burst-count", { scale: 1, autoAlpha: 1, duration: 0.32, ease: "back.out(2)" })
      .to({}, { duration: 1.6 }),
  );
  return (
    <DiagramFrame eyebrow="Burst detection" title="Retries are requests. A burst is distinct sessions." caption="A temporary membership row prevents one reconnecting browser from looking like a crowd. The aggregate increments once for each unique session in a short window.">
      <div ref={root} className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className={`${box} text-left`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">One retrying session</p><div className="mt-3 flex flex-wrap gap-1.5">{[1, 2, 3, 4].map((n) => <span key={n} className="burst-retry rounded bg-rose-50 px-2 py-1 font-mono text-[10px] text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">ses_A · request {n}</span>)}</div><p className="mt-3 text-[10px] text-gray-500">membership row: one</p></div>
        <div className="text-center text-sm text-gray-400">≠</div>
        <div className={`${box} text-left`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Distinct joiners</p><div className="mt-3 flex flex-wrap gap-1.5">{["ses_A", "ses_B", "ses_C"].map((id) => <span key={id} className="burst-unique rounded bg-emerald-50 px-2 py-1 font-mono text-[10px] text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">{id}</span>)}</div><p className="burst-count mt-3 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">aggregate count: 3</p></div>
      </div>
    </DiagramFrame>
  );
}

export function BanScopeDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.35 })
      .set(".scope-card", { y: 7, autoAlpha: 0.55 })
      .to(".scope-card", { y: 0, autoAlpha: 1, stagger: 0.16, duration: 0.32, ease: "back.out(1.6)" })
      .to(".scope-public", { borderColor: "#f59e0b", duration: 0.25, yoyo: true, repeat: 1 })
      .to(".scope-public-route", { x: 5, duration: 0.28, yoyo: true, repeat: 1, ease: "power1.inOut" })
      .to({}, { duration: 1.6 }),
  );
  return (
    <DiagramFrame eyebrow="Scoped enforcement" title="The action states exactly where someone can go" caption="A cluster-level restriction is not a generic boolean. Room, Public, and Platform scopes map to different product outcomes and different moderator intent.">
      <div ref={root} className="grid gap-3 md:grid-cols-3">
        <div className={`${box} scope-card`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Room</p><p className="mt-3 text-[10px] text-rose-700 dark:text-rose-300">one named room blocked</p><p className="mt-1 text-[10px] text-gray-500">criminal world unaffected</p></div>
        <div className={`${box} scope-card scope-public`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Public containment</p><p className="mt-3 text-[10px] text-rose-700 dark:text-rose-300">public rooms blocked</p><p className="scope-public-route mt-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">→ criminal world allowed</p></div>
        <div className={`${box} scope-card`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">Platform</p><p className="mt-3 text-[10px] text-rose-700 dark:text-rose-300">all access blocked</p><p className="mt-1 text-[10px] text-gray-500">visible explanation + appeal</p></div>
      </div>
    </DiagramFrame>
  );
}

export function PersonGroupDiagram() {
  const root = useDiagram(() =>
    gsap.timeline({ repeat: -1, repeatDelay: 1.3 })
      .set(".person-identity", { scale: 0.75, autoAlpha: 0.45 })
      .set(".person-link", { scaleX: 0 })
      .set(".person-audit", { autoAlpha: 0, y: 6 })
      .to(".person-identity", { scale: 1, autoAlpha: 1, stagger: 0.12, duration: 0.3, ease: "back.out(1.8)" })
      .to(".person-link", { scaleX: 1, stagger: 0.08, duration: 0.3, ease: "power2.out" })
      .to(".person-audit", { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" })
      .to({}, { duration: 1.6 }),
  );
  return (
    <DiagramFrame eyebrow="Moderator-approved link" title="Person groups connect product profiles without mutating evidence" caption="Clusters remain technical evidence. The group is only written after a moderator approves a candidate, and every link or unlink is retained in the audit trail.">
      <div ref={root} className="grid gap-3 md:grid-cols-[1fr_auto_1.2fr_auto_1fr] md:items-center">
        <div className="flex justify-center gap-2"><span className="person-identity rounded-lg border border-gray-200 bg-white px-2 py-2 font-mono text-[10px] text-gray-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">identity_A</span><span className="person-identity rounded-lg border border-gray-200 bg-white px-2 py-2 font-mono text-[10px] text-gray-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">identity_B</span></div>
        <div className="person-link h-px origin-left bg-emerald-400 md:h-0.5 md:w-8" />
        <div className={`${box} border-emerald-200 dark:border-emerald-900`}><p className="text-xs font-medium text-gray-900 dark:text-neutral-100">person_group_17</p><p className="mt-2 text-[10px] text-emerald-700 dark:text-emerald-300">approved conclusion</p></div>
        <div className="person-link h-px origin-left bg-emerald-400 md:h-0.5 md:w-8" />
        <div className="person-audit rounded-xl border border-gray-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950"><p className="text-[10px] font-medium text-gray-900 dark:text-neutral-100">audit entry</p><p className="mt-1 text-[10px] text-gray-500">moderator · reason · time · candidate</p></div>
      </div>
    </DiagramFrame>
  );
}
