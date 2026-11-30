import { describe, expect, it, vi } from "vitest";
import {
  SoilGridsService,
  type SoilGridResponse,
} from "../SoilGridsService";

describe("SoilGridsService.mapToSoilData", () => {
  it("maps compatible measurements and flags unavailable N/P/K recommendation inputs", () => {
    const result = SoilGridsService.mapToSoilData({
      properties: {
        layers: [
          { name: "phh2o", depths: [{ depth_interval: "0-5cm", values: { mean: 63 } }] },
          { name: "soc", depths: [{ depth_interval: "0-5cm", values: { mean: 100 } }] },
          { name: "clay", depths: [{ depth_interval: "0-5cm", values: { mean: 300 } }] },
          { name: "sand", depths: [{ depth_interval: "0-5cm", values: { mean: 400 } }] },
        ],
      },
    } satisfies SoilGridResponse);

    expect(result.nitrogen).toBe(200);
    expect(result.pH).toBe(6.3);
    expect(result.organicCarbon).toBe(1);
    expect(result.availableProperties).toEqual({
      pH: true,
      organicCarbon: true,
      nitrogen: false,
    });
    expect(result.defaultedFields).toEqual(["nitrogen", "phosphorus", "potassium"]);
  });

  it("marks missing properties as defaults instead of presenting them as measured", () => {
    const result = SoilGridsService.mapToSoilData({
      properties: { layers: [] },
    });

    expect(result.availableProperties).toEqual({
      pH: false,
      organicCarbon: false,
      nitrogen: false,
    });
    expect(result.defaultedFields).toEqual([
      "nitrogen",
      "pH",
      "organic carbon",
      "soil type",
      "phosphorus",
      "potassium",
    ]);
  });

  it("requests SOC rather than the organic-carbon density layer", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ properties: { layers: [] } }), {
        status: 200,
      }),
    );

    try {
      await SoilGridsService.getSoilProperties(1, 2);
      const requestUrl = new URL(String(fetchSpy.mock.calls[0][0]));
      expect(requestUrl.searchParams.get("property")).toBe(
        "phh2o,soc,clay,sand",
      );
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("marks soil type as defaulted when either texture fraction is missing", () => {
    const result = SoilGridsService.mapToSoilData({
      properties: {
        layers: [
          { name: "clay", depths: [{ depth_interval: "0-5cm", values: { mean: 300 } }] },
        ],
      },
    } satisfies SoilGridResponse);

    expect(result.defaultedFields).toContain("soil type");
  });
});
