import { describe, expect, it } from "vitest";
import { compareSoilSources } from "../soilSourceComparison";

describe("compareSoilSources", () => {
  it("reports pH differences between the two sources", () => {
    const result = compareSoilSources(
      { pH: 6.5 },
      { pH: 6.2 },
    );

    expect(result.status).toBe("compared");
    expect(result.fields).toEqual([
      {
        label: "pH",
        unit: "",
        cardValue: 6.5,
        soilGridsValue: 6.2,
        absoluteDifference: 0.3,
        reviewThreshold: 0.5,
        status: "within-threshold",
      },
    ]);
  });

  it("flags values beyond the provisional review thresholds", () => {
    const result = compareSoilSources(
      { pH: 7.2 },
      { pH: 6.5 },
    );

    expect(result.fields?.map((field) => field.status)).toEqual(["review"]);
  });
});
