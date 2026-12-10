import { afterEach, describe, expect, it, vi } from "vitest";

// A fake database, so the test never writes to the real one. `returning`
// decides what the insert gives back: a new row, or nothing when the name
// is already taken.
const { values, returning } = vi.hoisted(() => {
  const returning = vi.fn();
  const values = vi.fn(() => ({ onConflictDoNothing: () => ({ returning }) }));
  return { values, returning };
});

vi.mock("@/db", () => ({
  db: { insert: () => ({ values }) },
}));
// these need a logged-in request and a running Next.js, which a test doesn't have
vi.mock("@/lib/session", () => ({ requireSession: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { addFood } from "./actions";

function foodForm(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value);
  }
  return formData;
}

const PISTACHIOS = {
  name: "Pistachios",
  kcalPer100g: "562",
  carbsPer100g: "28",
  proteinPer100g: "20",
  fatPer100g: "45,3",
};

afterEach(() => {
  vi.clearAllMocks();
});

describe("addFood", () => {
  it("saves a new food and says so", async () => {
    returning.mockResolvedValue([{ id: 1 }]);

    const result = await addFood(null, foodForm(PISTACHIOS));

    expect(result).toEqual({ status: "saved", message: "Saved Pistachios." });
    expect(values).toHaveBeenCalledWith({
      name: "Pistachios",
      kcalPer100g: 562,
      carbsPer100g: 28,
      proteinPer100g: 20,
      fatPer100g: 45.3,
    });
  });

  it("says when the name is already in the library, and keeps what was typed", async () => {
    returning.mockResolvedValue([]);

    const result = await addFood(null, foodForm(PISTACHIOS));

    expect(result.status).toBe("error");
    expect(result.message).toContain("already in your library");
    expect(result.values).toEqual(PISTACHIOS);
  });

  it("doesn't save an empty or negative number", async () => {
    const empty = await addFood(null, foodForm({ ...PISTACHIOS, fatPer100g: "" }));
    const negative = await addFood(null, foodForm({ ...PISTACHIOS, kcalPer100g: "-5" }));

    expect(empty.status).toBe("error");
    expect(negative.status).toBe("error");
    expect(values).not.toHaveBeenCalled();
  });

  it("doesn't save a food without a name", async () => {
    const result = await addFood(null, foodForm({ ...PISTACHIOS, name: "  " }));

    expect(result).toMatchObject({ status: "error", message: "Give the food a name." });
    expect(values).not.toHaveBeenCalled();
  });
});
