import { describe, expect, it } from "vitest";
import { macrosForGrams, round1 } from "./nutrition";

const pistachios = {
  kcalPer100g: 562,
  carbsPer100g: 27.2,
  proteinPer100g: 20.2,
  fatPer100g: 45.3,
};

describe("macrosForGrams", () => {
  it("gives the label values for 100 g", () => {
    expect(macrosForGrams(pistachios, 100)).toEqual({
      kcal: 562,
      carbs: 27.2,
      protein: 20.2,
      fat: 45.3,
    });
  });

  it("scales by grams, kcal to whole numbers and macros to one decimal", () => {
    expect(macrosForGrams(pistachios, 30)).toEqual({
      kcal: 169, // 168.6
      carbs: 8.2, // 8.16
      protein: 6.1, // 6.06
      fat: 13.6, // 13.59
    });
  });

  it("gives zero for zero grams", () => {
    expect(macrosForGrams(pistachios, 0)).toEqual({
      kcal: 0,
      carbs: 0,
      protein: 0,
      fat: 0,
    });
  });
});

describe("round1", () => {
  it("rounds to one decimal", () => {
    expect(round1(8.16)).toBe(8.2);
    expect(round1(8.14)).toBe(8.1);
    expect(round1(5)).toBe(5);
  });
});
