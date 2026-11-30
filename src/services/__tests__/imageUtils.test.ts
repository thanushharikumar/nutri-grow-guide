import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RecommendationResult } from "@/services/recommendationEngine";
import { supabase } from "@/integrations/supabase/client";
import { callRecommendationApi } from "../imageUtils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: {
      invoke: vi.fn(),
    },
  },
}));

const invoke = vi.mocked(supabase.functions.invoke);

const result: RecommendationResult = {
  fertilizer: { nitrogen: 100, phosphorus: 40, potassium: 50 },
  calculationTrace: {
    cropType: "rice",
    baseRequirements: {
      nitrogen: 100,
      phosphorus: 40,
      potassium: 50,
      source: "default",
    },
    soilInputs: {
      soilType: "loamy",
      pH: 6.5,
      nitrogen: 150,
      phosphorus: 25,
      potassium: 120,
      organicCarbon: 1.2,
    },
    multipliers: {
      pH: 1,
      soilType: { nitrogen: 1, phosphorus: 1, potassium: 1 },
      existingSoilNutrients: { nitrogen: 0.5, phosphorus: 0.5, potassium: 0.4 },
      rainfall: 0.95,
      temperature: 1,
    },
    finalRecommendation: { nitrogen: 100, phosphorus: 40, potassium: 50 },
  },
  fertilizers: [],
  sustainabilityScore: 50,
  recommendations: [],
  warnings: [],
  products: [],
  applicationSchedule: [],
  weatherConsiderations: [],
};

const payload = {
  cropType: "rice",
  soilType: "loamy",
  pH: 6.5,
  nitrogen: 150,
  phosphorus: 25,
  potassium: 120,
  organicCarbon: 1.2,
};

describe("callRecommendationApi", () => {
  beforeEach(() => {
    invoke.mockReset();
  });

  it("uses the authenticated Supabase function client", async () => {
    invoke.mockResolvedValueOnce({ data: result, error: null });

    await expect(callRecommendationApi(payload)).resolves.toBe(result);
    expect(invoke).toHaveBeenCalledWith("getFertilizerRecommendation", {
      body: payload,
    });
  });

  it("surfaces function errors and rejects empty responses", async () => {
    invoke.mockResolvedValueOnce({ data: null, error: new Error("request failed") });
    await expect(callRecommendationApi(payload)).rejects.toThrow("request failed");

    invoke.mockResolvedValueOnce({ data: null, error: null });
    await expect(callRecommendationApi(payload)).rejects.toThrow(
      "The recommendation function returned no data",
    );
  });
});
