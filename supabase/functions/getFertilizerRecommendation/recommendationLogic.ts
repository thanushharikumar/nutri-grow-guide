export type SoilType =
  | "sandy"
  | "loamy"
  | "clayey"
  | "silty"
  | "black"
  | "red"
  | "laterite";

export interface SoilInputs {
  soilType: SoilType;
  pH: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  organicCarbon: number;
}

export interface BaseRequirements {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  source: "crop-rule" | "default";
}

export interface WeatherInputs {
  rainfall?: number;
  temperature?: number;
}

export interface CalculationTrace {
  cropType: string;
  baseRequirements: BaseRequirements;
  soilInputs: SoilInputs;
  multipliers: {
    pH: number;
    soilType: {
      nitrogen: number;
      phosphorus: number;
      potassium: number;
    };
    existingSoilNutrients: {
      nitrogen: number;
      phosphorus: number;
      potassium: number;
    };
    rainfall: number;
    temperature: number;
  };
  finalRecommendation: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  };
}

export interface RecommendationCalculation {
  fertilizer: CalculationTrace["finalRecommendation"];
  calculationTrace: CalculationTrace;
}

const soilTypeMultipliers: Record<
  SoilType,
  { nitrogen: number; phosphorus: number; potassium: number }
> = {
  sandy: { nitrogen: 1.2, phosphorus: 1.1, potassium: 1.3 },
  loamy: { nitrogen: 1.0, phosphorus: 1.0, potassium: 1.0 },
  clayey: { nitrogen: 0.9, phosphorus: 1.2, potassium: 0.8 },
  silty: { nitrogen: 1.0, phosphorus: 1.0, potassium: 1.1 },
  black: { nitrogen: 1.0, phosphorus: 1.0, potassium: 1.0 },
  red: { nitrogen: 1.0, phosphorus: 1.0, potassium: 1.0 },
  laterite: { nitrogen: 1.0, phosphorus: 1.0, potassium: 1.0 },
};

function assertInRange(name: string, value: number, min: number, max: number) {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${name} must be between ${min} and ${max}`);
  }
}

function finiteWeatherValue(value: number | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

export function calculateRecommendation(
  cropType: string,
  soil: SoilInputs,
  base: BaseRequirements,
  weather?: WeatherInputs | null,
): RecommendationCalculation {
  if (!cropType.trim()) {
    throw new TypeError("cropType is required");
  }

  assertInRange("pH", soil.pH, 0, 14);
  assertInRange("nitrogen", soil.nitrogen, 0, 1000);
  assertInRange("phosphorus", soil.phosphorus, 0, 200);
  assertInRange("potassium", soil.potassium, 0, 500);
  assertInRange("organicCarbon", soil.organicCarbon, 0, 10);

  for (const [name, value] of Object.entries(base)) {
    if (name !== "source" && (!Number.isFinite(value) || value < 0)) {
      throw new RangeError(`Base ${name} requirement must be a non-negative number`);
    }
  }

  const pHMultiplier = soil.pH < 6.0 ? 1.1 : soil.pH > 8.0 ? 0.9 : 1.0;
  const soilMultiplier = soilTypeMultipliers[soil.soilType];
  const nutrientMultipliers = {
    nitrogen: Math.max(0.3, 1 - soil.nitrogen / 300),
    phosphorus: Math.max(0.3, 1 - soil.phosphorus / 50),
    potassium: Math.max(0.3, 1 - soil.potassium / 200),
  };

  const rainfall = finiteWeatherValue(weather?.rainfall);
  const temperature = finiteWeatherValue(weather?.temperature);
  const rainfallMultiplier = rainfall === undefined
    ? 0.95
    : rainfall > 5
    ? 1.1
    : 0.95;
  const temperatureMultiplier = temperature !== undefined && temperature > 30
    ? 1.05
    : 1.0;

  const fertilizer = {
    nitrogen: Math.round(
      base.nitrogen *
        pHMultiplier *
        soilMultiplier.nitrogen *
        nutrientMultipliers.nitrogen *
        rainfallMultiplier *
        temperatureMultiplier,
    ),
    phosphorus: Math.round(
      base.phosphorus *
        pHMultiplier *
        soilMultiplier.phosphorus *
        nutrientMultipliers.phosphorus *
        temperatureMultiplier,
    ),
    potassium: Math.round(
      base.potassium *
        pHMultiplier *
        soilMultiplier.potassium *
        nutrientMultipliers.potassium *
        temperatureMultiplier,
    ),
  };

  return {
    fertilizer,
    calculationTrace: {
      cropType,
      baseRequirements: base,
      soilInputs: soil,
      multipliers: {
        pH: pHMultiplier,
        soilType: soilMultiplier,
        existingSoilNutrients: nutrientMultipliers,
        rainfall: rainfallMultiplier,
        temperature: temperatureMultiplier,
      },
      finalRecommendation: fertilizer,
    },
  };
}
