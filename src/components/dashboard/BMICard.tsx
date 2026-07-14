import { Scale, TrendingUp, Heart } from "lucide-react";

// ── BMIData shape (mirrors the backend bmi.tool.ts BMIData interface) ─────────
export interface BMIData {
  bmi: number;
  category: string;
  colorClass: "blue" | "green" | "yellow" | "red";
  weight_kg: number;
  height_cm: number;
  tips: string[];
  healthyRange: string;
}

// ── Per-category color tokens ─────────────────────────────────────────────────
const STYLES = {
  blue: {
    value: "text-blue-400",
    badge: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    stat: "bg-blue-500/10 border-blue-500/25",
    dot: "bg-blue-400",
    card: "border-blue-500/20",
    glow: "shadow-blue-500/10",
  },
  green: {
    value: "text-emerald-400",
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    stat: "bg-emerald-500/10 border-emerald-500/25",
    dot: "bg-emerald-400",
    card: "border-emerald-500/20",
    glow: "shadow-emerald-500/10",
  },
  yellow: {
    value: "text-amber-400",
    badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    stat: "bg-amber-500/10 border-amber-500/25",
    dot: "bg-amber-400",
    card: "border-amber-500/20",
    glow: "shadow-amber-500/10",
  },
  red: {
    value: "text-red-400",
    badge: "bg-red-500/15 text-red-400 border-red-500/30",
    stat: "bg-red-500/10 border-red-500/25",
    dot: "bg-red-400",
    card: "border-red-500/20",
    glow: "shadow-red-500/10",
  },
};

// ── Progress bar helpers ──────────────────────────────────────────────────────
// We map BMI to a 10-40 scale (30-unit range)
const SCALE_MIN = 10;
const SCALE_MAX = 40;

const toPct = (v: number) =>
  ((Math.min(Math.max(v, SCALE_MIN), SCALE_MAX) - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;

const SEGMENTS = [
  { label: "Underweight", from: 10, to: 18.5, color: "bg-blue-500" },
  { label: "Normal", from: 18.5, to: 25, color: "bg-emerald-500" },
  { label: "Overweight", from: 25, to: 30, color: "bg-amber-500" },
  { label: "Obese", from: 30, to: 40, color: "bg-red-500" },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function BMICard({ data }: { data: BMIData }) {
  const d = data;
  const s = STYLES[d.colorClass];
  const pos = Math.min(Math.max(toPct(d.bmi), 2), 98); // keep marker inside bar

  return (
    <div
      className={`
        relative w-full max-w-xs rounded-2xl border ${s.card}
        bg-zinc-900/90 backdrop-blur-sm
        shadow-xl ${s.glow} p-5 space-y-4
      `}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${s.badge}`}>
            <Scale className="w-3.5 h-3.5" />
          </div>
          <span className="text-[11px] font-semibold tracking-widest uppercase text-zinc-500">
            BMI Result
          </span>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${s.badge}`}>
          {d.category}
        </span>
      </div>

      {/* ── Large BMI number ────────────────────────────────────────────────── */}
      <div className="flex flex-col items-center py-1">
        <span className={`text-[64px] font-black leading-none tracking-tight ${s.value}`}>
          {d.bmi.toFixed(1)}
        </span>
        <span className="text-[11px] text-zinc-500 mt-1.5">Body Mass Index</span>
      </div>

      {/* ── Segmented progress bar ──────────────────────────────────────────── */}
      <div className="space-y-1.5">
        {/* Bar */}
        <div className="relative h-3 rounded-full">
          {/* Coloured segments */}
          <div className="absolute inset-0 flex rounded-full overflow-hidden gap-[2px]">
            {SEGMENTS.map((seg) => (
              <div
                key={seg.label}
                style={{ width: `${toPct(seg.to) - toPct(seg.from)}%` }}
                className={`${seg.color} opacity-75 first:rounded-l-full last:rounded-r-full`}
              />
            ))}
          </div>

          {/* Floating marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2
                       w-5 h-5 rounded-full bg-white border-[3px] border-zinc-900
                       shadow-lg ring-2 ring-white/25 z-10 transition-all duration-500"
            style={{ left: `${pos}%` }}
          />
        </div>

        {/* Category name labels */}
        <div className="flex justify-between text-[10px] font-medium">
          <span className="text-blue-400">Underweight</span>
          <span className="text-emerald-400">Normal</span>
          <span className="text-amber-400">Overweight</span>
          <span className="text-red-400">Obese</span>
        </div>

        {/* Boundary value labels */}
        <div className="flex justify-between text-[9px] text-zinc-600">
          <span>&lt;18.5</span>
          <span>18.5</span>
          <span>25</span>
          <span>≥30</span>
        </div>
      </div>

      {/* ── Stat chips ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col items-center py-2.5 px-2 rounded-xl bg-zinc-800/60 border border-zinc-700/40">
          <span className="text-[10px] text-zinc-500 mb-0.5">Weight</span>
          <span className="text-white text-sm font-bold leading-none">
            {d.weight_kg}
            <span className="text-[10px] font-normal text-zinc-500 ml-0.5">kg</span>
          </span>
        </div>

        <div className="flex flex-col items-center py-2.5 px-2 rounded-xl bg-zinc-800/60 border border-zinc-700/40">
          <span className="text-[10px] text-zinc-500 mb-0.5">Height</span>
          <span className="text-white text-sm font-bold leading-none">
            {d.height_cm}
            <span className="text-[10px] font-normal text-zinc-500 ml-0.5">cm</span>
          </span>
        </div>

        <div className={`flex flex-col items-center py-2.5 px-2 rounded-xl border ${s.stat}`}>
          <span className="text-[10px] text-zinc-500 mb-0.5">Ideal</span>
          <span className={`text-[11px] font-semibold text-center leading-tight ${s.value}`}>
            {d.healthyRange}
          </span>
        </div>
      </div>

      {/* ── Divider ─────────────────────────────────────────────────────────── */}
      <div className="border-t border-zinc-800/70" />

      {/* ── Health tips ─────────────────────────────────────────────────────── */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 mb-1">
          <Heart className="w-3 h-3 text-zinc-500" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Health Tips
          </span>
        </div>

        {d.tips.map((tip, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className={`w-1.5 h-1.5 rounded-full mt-[5px] shrink-0 ${s.dot}`} />
            <span className="text-[12px] text-zinc-400 leading-relaxed">{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
