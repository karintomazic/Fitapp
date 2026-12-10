import { afterEach, describe, expect, it, vi } from "vitest";
import {
  currentWeekLocal,
  datesInCurrentMonthLocal,
  datesInMonth,
  longDayLabel,
  mondayOffset,
  monthLabel,
  shiftMonth,
  shortDayLabel,
  todayLocal,
} from "./date";

// The tests run with TIMEZONE=Europe/Ljubljana (see vitest.config.ts).

afterEach(() => {
  vi.useRealTimers();
});

describe("todayLocal", () => {
  it("uses the local date, not the UTC date", () => {
    // 23:30 UTC on 14 Nov is already 00:30 on 15 Nov in Ljubljana
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-14T23:30:00Z"));

    expect(todayLocal()).toBe("2026-11-15");
  });
});

describe("datesInCurrentMonthLocal", () => {
  it("lists every day from the 1st through today", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-03T10:00:00Z"));

    expect(datesInCurrentMonthLocal()).toEqual(["2026-11-01", "2026-11-02", "2026-11-03"]);
  });

  it("doesn't skip the day the clocks go forward", () => {
    // 00:30 on 29 March 2027 in Ljubljana; 28 March only had 23 hours
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-03-28T22:30:00Z"));

    const dates = datesInCurrentMonthLocal();
    expect(dates).toHaveLength(29);
    expect(dates.slice(-3)).toEqual(["2027-03-27", "2027-03-28", "2027-03-29"]);
  });

  it("doesn't repeat a day when the clocks go back", () => {
    // 23:30 on 31 October 2027 in Ljubljana; that day had 25 hours
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-10-31T22:30:00Z"));

    const dates = datesInCurrentMonthLocal();
    expect(dates).toHaveLength(31);
    expect(new Set(dates).size).toBe(31);
    expect(dates.slice(-2)).toEqual(["2027-10-30", "2027-10-31"]);
  });
});

describe("currentWeekLocal", () => {
  it("returns Monday to Sunday of this week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-03T10:00:00Z")); // a Thursday

    expect(currentWeekLocal()).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
  });

  it("starts on today when today is a Monday", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-30T10:00:00Z"));

    expect(currentWeekLocal()[0]).toBe("2026-11-30");
  });
});

describe("datesInMonth", () => {
  it("knows how many days a month has", () => {
    expect(datesInMonth("2026-11")).toHaveLength(30);
    expect(datesInMonth("2026-12")).toHaveLength(31);
  });

  it("handles February in leap years", () => {
    expect(datesInMonth("2026-02")).toHaveLength(28);
    expect(datesInMonth("2028-02")).toHaveLength(29);
  });

  it("returns YYYY-MM-DD dates, first to last", () => {
    const dates = datesInMonth("2026-11");
    expect(dates[0]).toBe("2026-11-01");
    expect(dates[29]).toBe("2026-11-30");
  });
});

describe("shiftMonth", () => {
  it("moves one month forward and back", () => {
    expect(shiftMonth("2026-11", 1)).toBe("2026-12");
    expect(shiftMonth("2026-11", -1)).toBe("2026-10");
  });

  it("crosses into the next and previous year", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});

describe("mondayOffset", () => {
  it("counts the empty cells before day 1 in a Monday-first grid", () => {
    expect(mondayOffset("2026-11-30")).toBe(0); // Monday
    expect(mondayOffset("2026-11-01")).toBe(6); // Sunday
    expect(mondayOffset("2026-12-01")).toBe(1); // Tuesday
  });
});

describe("labels", () => {
  it("formats short and long day labels", () => {
    expect(shortDayLabel("2026-11-16")).toBe("Mon 16 Nov");
    expect(longDayLabel("2026-11-14")).toBe("Saturday 14 November");
  });

  it("formats a month label", () => {
    expect(monthLabel("2026-09")).toBe("September 2026");
  });
});
