import { STATUS } from "@/lib/brand";

export type RoomStatus = keyof typeof STATUS;

/**
 * The door sign's status chip: a solid pill with a dot. The site's signature
 * motif. Colors are the product's own (free, soon, busy) and are used for
 * this motif only: the label sits on the color in ink or white, whichever
 * reads (amber and green take ink, red takes white, as on the sign).
 */
export default function StatusChip({
  status,
  label,
  size = "md",
}: {
  status: RoomStatus;
  label: string;
  size?: "sm" | "md";
}) {
  const light = status === "busy";
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${
        size === "sm" ? "gap-1.5 px-2.5 py-1 text-xs" : "gap-2 px-4 py-1.5 text-sm sm:text-base"
      } ${light ? "text-white" : "text-ink"}`}
      style={{ backgroundColor: STATUS[status] }}
    >
      <span
        className={`shrink-0 rounded-full ${size === "sm" ? "h-1.5 w-1.5" : "h-2.5 w-2.5"} ${light ? "bg-white" : "bg-ink"}`}
        aria-hidden
      />
      {label}
    </span>
  );
}
