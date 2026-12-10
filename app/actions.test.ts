import { afterEach, describe, expect, it, vi } from "vitest";

// A fake database, so the test never writes to the real one. It only records
// what the actions tried to save or delete. `returning` decides what adding a
// food gives back: a new row, or nothing when the name is already taken.
const { values, returning, onConflictDoUpdate, deleteWhere } = vi.hoisted(() => {
  const returning = vi.fn();
  const onConflictDoUpdate = vi.fn();
  const values = vi.fn(() => ({
    onConflictDoNothing: () => ({ returning }),
    onConflictDoUpdate,
  }));
  const deleteWhere = vi.fn();
  return { values, returning, onConflictDoUpdate, deleteWhere };
});

vi.mock("@/db", () => ({
  db: {
    insert: () => ({ values }),
    delete: () => ({ where: deleteWhere }),
  },
}));
// these need a logged-in request and a running Next.js, which a test doesn't have
vi.mock("@/lib/session", () => ({ requireSession: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { addFood, logWeight } from "./actions";

function formWith(fields: Record<string, string>) {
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

    const result = await addFood(null, formWith(PISTACHIOS));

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

    const result = await addFood(null, formWith(PISTACHIOS));

    expect(result.status).toBe("error");
    expect(result.message).toContain("already in your library");
    expect(result.values).toEqual(PISTACHIOS);
  });

  it("doesn't save an empty or negative number", async () => {
    const empty = await addFood(null, formWith({ ...PISTACHIOS, fatPer100g: "" }));
    const negative = await addFood(null, formWith({ ...PISTACHIOS, kcalPer100g: "-5" }));

    expect(empty.status).toBe("error");
    expect(negative.status).toBe("error");
    expect(values).not.toHaveBeenCalled();
  });

  it("doesn't save a food without a name", async () => {
    const result = await addFood(null, formWith({ ...PISTACHIOS, name: "  " }));

    expect(result).toMatchObject({ status: "error", message: "Give the food a name." });
    expect(values).not.toHaveBeenCalled();
  });
});

describe("logWeight", () => {
  it("saves the morning and evening weight, with a comma or a dot", async () => {
    await logWeight(formWith({ morningKg: "64,2", eveningKg: "64.9" }));

    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({ morningKg: 64.2, eveningKg: 64.9 }),
    );
    expect(onConflictDoUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ set: { morningKg: 64.2, eveningKg: 64.9 } }),
    );
  });

  it("removes a weight whose field was emptied", async () => {
    await logWeight(formWith({ morningKg: "64,2", eveningKg: "" }));

    expect(onConflictDoUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ set: { morningKg: 64.2, eveningKg: null } }),
    );
  });

  it("removes the day when both fields are empty", async () => {
    await logWeight(formWith({ morningKg: "", eveningKg: "" }));

    expect(deleteWhere).toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
  });

  it("doesn't save a weight of 0 or below", async () => {
    await logWeight(formWith({ morningKg: "-70", eveningKg: "" }));
    await logWeight(formWith({ morningKg: "0", eveningKg: "" }));

    expect(values).not.toHaveBeenCalled();
    expect(deleteWhere).not.toHaveBeenCalled();
  });
});
