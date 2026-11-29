import { CircleCheckIcon, CircleXIcon, ClockIcon, FlaskIcon, HalfIcon } from "@/components/icons";

export type MarkKind = "works" | "yes" | "partly" | "standIn" | "notYet" | "no";

/**
 * Each mark has a shape of its own as well as a color, and always its word
 * beside it: it reads in black and white, and aloud.
 */
const STYLE = {
  works: { Icon: CircleCheckIcon, tone: "text-green-800" },
  yes: { Icon: CircleCheckIcon, tone: "text-green-800" },
  partly: { Icon: HalfIcon, tone: "text-amber-800" },
  standIn: { Icon: FlaskIcon, tone: "text-link" },
  notYet: { Icon: ClockIcon, tone: "text-ink-2" },
  no: { Icon: CircleXIcon, tone: "text-ink-2" },
} as const;

/** The tint of a cell or a row that carries the mark. */
export const MARK_TINT: Record<MarkKind, string> = {
  works: "bg-green-700/5",
  yes: "bg-green-700/5",
  partly: "bg-amber-500/10",
  standIn: "bg-link/5",
  notYet: "",
  no: "",
};

/** A mark of the grids and tables: what works, what works partly, what is only tested against a stand-in, what does not. */
export default function Mark({ kind, label, className = "" }: { kind: MarkKind; label: string; className?: string }) {
  const { Icon, tone } = STYLE[kind];
  return (
    <span className={`inline-flex items-start gap-1.5 text-sm font-semibold ${tone} ${className}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
