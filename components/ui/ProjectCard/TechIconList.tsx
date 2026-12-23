import { TECH_ICONS } from "@/lib/projects";
import type { IconType } from "react-icons";

interface TechIconListProps {
  techs: string[];
  label: string;
}

export default function TechIconList({
  techs,
  label,
}: TechIconListProps): React.ReactElement | null {
  if (!techs || techs.length === 0) return null;

  return (
    <div className="min-w-0">
      <h5 className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
        {label}
      </h5>
      <ul className="flex flex-wrap gap-2">
        {techs.map((tech) => {
          const Icon: IconType = TECH_ICONS[tech] || TECH_ICONS["React"];
          return (
            <li
              key={tech}
              className="inline-flex min-h-8 items-center gap-2 rounded-full border border-slate-600/80 bg-slate-950/60 px-2.5 py-1.5 text-xs font-medium text-slate-100"
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-300" />
              <span>{tech}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
