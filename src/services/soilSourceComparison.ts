import type { SoilHealthData } from "./soilHealthService";

export interface SoilSourceComparisonField {
  label: string;
  unit: string;
  cardValue: number;
  soilGridsValue: number;
  absoluteDifference: number;
  reviewThreshold: number;
  status: "within-threshold" | "review";
}

export interface SoilSourceComparison {
  status: "compared" | "unavailable";
  reason?: string;
  fields?: SoilSourceComparisonField[];
}

const reviewThresholds = {
  pH: 0.5,
};

export function compareSoilSources(
  card: Pick<SoilHealthData, "pH">,
  soilGrids: Pick<SoilHealthData, "pH">,
): SoilSourceComparison {
  const fields: SoilSourceComparisonField[] = [
    {
      label: "pH",
      unit: "",
      cardValue: card.pH,
      soilGridsValue: soilGrids.pH,
      absoluteDifference: Number(Math.abs(card.pH - soilGrids.pH).toFixed(2)),
      reviewThreshold: reviewThresholds.pH,
      status: Math.abs(card.pH - soilGrids.pH) > reviewThresholds.pH
        ? "review"
        : "within-threshold",
    },
  ];

  return { status: "compared", fields };
}
