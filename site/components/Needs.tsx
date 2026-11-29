import {
  CpuIcon,
  DashboardIcon,
  DoorIcon,
  FileIcon,
  PhoneIcon,
  PlusIcon,
  TabletIcon,
  TvIcon,
  VideoIcon,
  WebcamIcon,
} from "@/components/icons";
import type { SiteCopy } from "@/lib/site-copy";

const ONE = [CpuIcon, TvIcon, WebcamIcon, PhoneIcon];
const FLEET = [TabletIcon, DoorIcon, DashboardIcon, FileIcon];

/**
 * What you need, as two pictures side by side: one room (enough for a first
 * call), and what several rooms add to it. Each line has its icon; the plus
 * sign between the two says the second list comes on top of the first.
 */
export default function Needs({ copy }: { copy: SiteCopy }) {
  const h = copy.hardware;
  const card = (list: typeof h.one, icons: typeof ONE, tone: string, iconTone: string) => (
    <div className={`rounded-2xl border p-5 sm:p-6 ${tone}`}>
      <h3 className="text-lg font-bold">{list.title}</h3>
      <p className="mt-0.5 text-sm text-ink-2">{list.note}</p>
      <ul className="mt-4 flex flex-col gap-3">
        {list.items.map((item, i) => {
          const Icon = icons[i] ?? CpuIcon;
          return (
            <li key={item} className="flex items-start gap-3">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconTone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="pt-1.5 leading-snug text-pretty">{item}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
  return (
    <div>
      <div className="grid items-stretch gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3">
        {card(h.one, ONE, "border-green-700/25 bg-green-700/5", "bg-go text-white")}
        <PlusIcon className="mx-auto h-6 w-6 self-center text-ink-2" />
        {card(h.fleet, FLEET, "border-line bg-sheet", "bg-ink text-white")}
      </div>
      <p className="mt-4 flex gap-2.5 text-ink-2">
        <VideoIcon className="mt-1 h-4 w-4 shrink-0 text-go" />
        <span className="text-pretty">{h.firstCall}</span>
      </p>
    </div>
  );
}
