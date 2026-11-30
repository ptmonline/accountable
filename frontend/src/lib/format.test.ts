import {
  formatDate,
  formatDateTime,
  formatLongDate,
  money,
  monthLabel,
  plural,
  shortMoney,
  toDateTimeInput,
} from "./format";

test("money always carries its currency, in whole dollars", () => {
  expect(money(48500)).toBe("US$ 48,500");
  expect(money(0)).toBe("US$ 0");
  expect(money(1107500)).toBe("US$ 1,107,500");
  expect(money(-2500)).toBe("-US$ 2,500");
});

test("short money for large dashboard figures", () => {
  expect(shortMoney(1_200_000)).toBe("US$ 1.2M");
  expect(shortMoney(1_000_000)).toBe("US$ 1M");
  expect(shortMoney(999_999)).toBe("US$ 1M");
  expect(shortMoney(575_000)).toBe("US$ 575K");
  expect(shortMoney(48_500)).toBe("US$ 49K");
  expect(shortMoney(1_500)).toBe("US$ 1.5K");
  expect(shortMoney(950)).toBe("US$ 950");
});

test("dates and dates with times", () => {
  expect(formatDate("2026-03-12")).toBe("12 Mar 2026");
  expect(formatDate(null)).toBe("");
  expect(formatDateTime("2026-03-12T14:30:00")).toBe("12 Mar 2026, 14:30");
  expect(formatDateTime("2026-11-01T09:05:00")).toBe("1 Nov 2026, 09:05");
  expect(formatLongDate("2026-11-27")).toBe("Friday 27 November 2026");
  expect(monthLabel("2026-01")).toBe("Jan");
  expect(toDateTimeInput("2026-11-27T09:05:00")).toBe("2026-11-27T09:05");
});

test("plural", () => {
  expect(plural(1, "deal")).toBe("1 deal");
  expect(plural(28, "deal")).toBe("28 deals");
  expect(plural(2, "activity", "activities")).toBe("2 activities");
});
