import Link from "next/link";
import { longDayLabel } from "@/lib/date";

const DAY_NAMES = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

// The current week, Monday first. Today is highlighted; a dot marks days
// with food logged. Tapping a past day opens it in the calendar.
export function WeekStrip({
  week,
  today,
  loggedDates,
}: {
  week: string[];
  today: string;
  loggedDates: Set<string>;
}) {
  return (
    <ol className="grid grid-cols-7 gap-1.5 text-center">
      {week.map((date, i) => {
        const isToday = date === today;
        const isFuture = date > today;
        const isLogged = loggedDates.has(date);
        return (
          <li key={date}>
            <span aria-hidden className="text-[10px] font-semibold tracking-wide text-muted">
              {DAY_NAMES[i]}
            </span>
            <DayBox
              href={isFuture ? undefined : `/calendar?month=${date.slice(0, 7)}&day=${date}`}
              // screen readers hear "Monday 30 November, food logged", not just "30"
              label={`${longDayLabel(date)}${isLogged ? ", food logged" : ""}`}
              isToday={isToday}
              isFuture={isFuture}
            >
              {Number(date.slice(8, 10))}
              {isLogged && (
                <span
                  className={`absolute bottom-1 h-1 w-1 rounded-full ${
                    isToday ? "bg-white dark:bg-background" : "bg-mint"
                  }`}
                />
              )}
            </DayBox>
          </li>
        );
      })}
    </ol>
  );
}

function DayBox({
  href,
  label,
  isToday,
  isFuture,
  children,
}: {
  href?: string;
  label: string;
  isToday: boolean;
  isFuture: boolean;
  children: React.ReactNode;
}) {
  let colors = "glass";
  if (isToday) {
    colors = "bg-mint-ink text-white dark:text-background";
  } else if (isFuture) {
    colors = "text-muted";
  }
  const className = `relative mt-1 flex h-10 items-center justify-center rounded-xl text-sm font-semibold tabular-nums ${colors}`;

  return href ? (
    <Link
      href={href}
      aria-label={label}
      aria-current={isToday ? "date" : undefined}
      className={className}
    >
      {children}
    </Link>
  ) : (
    <span aria-label={label} role="img" className={className}>
      {children}
    </span>
  );
}
