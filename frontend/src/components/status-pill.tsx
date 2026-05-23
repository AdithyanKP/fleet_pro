interface StatusPillProps {
  label: string;
  tone: "green" | "blue" | "amber" | "red";
}

const toneClassMap: Record<StatusPillProps["tone"], string> = {
  green: "bg-accent/15 text-accent ring-accent/30",
  blue: "bg-ocean/15 text-ocean ring-ocean/30",
  amber: "bg-warning/15 text-warning ring-warning/30",
  red: "bg-danger/15 text-danger ring-danger/30",
};

export function StatusPill({ label, tone }: StatusPillProps) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ring-1 ${toneClassMap[tone]}`}>
      {label}
    </span>
  );
}

