import { describe, expect, it } from "vitest";
import {
  calculateRecommendation,
  type BaseRequirements,
  type SoilInputs,
} from "./recommendationLogic";

const base: BaseRequirements = {
  nitrogen: 120,
  phosphorus: 60,
  potassium: 40,
  source: "crop-rule",
};

const soil: SoilInputs = {
  soilType: "loamy",
  pH: 6.5,
  nitrogen: 150,
  phosphorus: 25,
  potassium: 120,
  organicCarbon: 1.2,
};

describe("calculateRecommendation", () => {
  it("applies existing nutrient and default rainfall adjustments", () => {
    const result = calculateRecommendation("rice", soil, base);

    expect(result.fertilizer).toEqual({
      nitrogen: 57,
      phosphorus: 30,
      potassium: 16,
    });
    expect(result.calculationTrace.baseRequirements.source).toBe("crop-rule");
  });

  it("uses the default base requirements when no crop rule is available", () => {
    const result = calculateRecommendation("wheat", soil, {
      ...base,
      source: "default",
    });

    expect(result.calculationTrace.baseRequirements.source).toBe("default");
  });

  it("applies low-pH, sandy-soil, heavy-rainfall, and high-temperature factors", () => {
    const result = calculateRecommendation(
      "maize",
      { ...soil, soilType: "sandy", pH: 5.5 },
      base,
      { rainfall: 6, temperature: 31 },
    );

    expect(result.calculationTrace.multipliers).toEqual({
      pH: 1.1,
      soilType: { nitrogen: 1.2, phosphorus: 1.1, potassium: 1.3 },
      existingSoilNutrients: { nitrogen: 0.5, phosphorus: 0.5, potassium: 0.4 },
      rainfall: 1.1,
      temperature: 1.05,
    });
    expect(result.fertilizer).toEqual({
      nitrogen: 91,
      phosphorus: 38,
      potassium: 24,
    });
  });

  it("applies alkaline-pH and clay-soil factors", () => {
    const result = calculateRecommendation(
      "rice",
      { ...soil, soilType: "clayey", pH: 8.1 },
      base,
      { rainfall: 0, temperature: 30 },
    );

    expect(result.fertilizer).toEqual({
      nitrogen: 46,
      phosphorus: 32,
      potassium: 12,
    });
  });

  it("keeps the minimum soil-nutrient multiplier for high nutrient values", () => {
    const result = calculateRecommendation(
      "rice",
      { ...soil, nitrogen: 1000, phosphorus: 200, potassium: 500 },
      base,
    );

    expect(result.calculationTrace.multipliers.existingSoilNutrients).toEqual({
      nitrogen: 0.3,
      phosphorus: 0.3,
      potassium: 0.3,
    });
  });

  it("accepts boundary soil measurements", () => {
    expect(() =>
      calculateRecommendation(
        "rice",
        {
          ...soil,
          pH: 0,
          nitrogen: 0,
          phosphorus: 0,
          potassium: 0,
          organicCarbon: 10,
        },
        base,
      ),
    ).not.toThrow();
  });

  it.each([
    ["pH", { pH: 14.1 }],
    ["nitrogen", { nitrogen: 1001 }],
    ["phosphorus", { phosphorus: 201 }],
    ["potassium", { potassium: 501 }],
    ["organic carbon", { organicCarbon: 10.1 }],
  ])("rejects out-of-range %s values", (_name, values) => {
    expect(() =>
      calculateRecommendation("rice", { ...soil, ...values }, base),
    ).toThrow(RangeError);
  });

  it("rejects non-finite soil measurements and an empty crop type", () => {
    expect(() =>
      calculateRecommendation("rice", { ...soil, nitrogen: Number.NaN }, base),
    ).toThrow(RangeError);
    expect(() => calculateRecommendation(" ", soil, base)).toThrow(TypeError);
  });
});
