// Recommendation Engine - Types and Interfaces
export interface SoilData {
  soilType: 'sandy' | 'loamy' | 'clayey' | 'silty';
  pH: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  organicCarbon: number;
}

export interface FertilizerRecommendation {
  type: string;
  amount: number;
  unit: string;
  timing: string;
  applicationMethod: string;
}

export interface ProductRecommendation {
  name: string;
  type: string;
  quantity: number;
  applicationTiming: string;
  method: string;
}

export interface ApplicationSchedule {
  stage: string;
  daysAfterPlanting: number;
  fertilizers: string[];
  quantity: string;
  method: string;
}

export interface CalculationTrace {
  cropType: string;
  baseRequirements: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    source: "crop-rule" | "default";
  };
  soilInputs: SoilData;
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

export interface RecommendationResult {
  fertilizer: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  };
  calculationTrace: CalculationTrace;
  fertilizers: FertilizerRecommendation[];
  sustainabilityScore: number;
  recommendations: string[];
  warnings?: string[];
  products: ProductRecommendation[];
  applicationSchedule: ApplicationSchedule[];
  weatherConsiderations: string[];
}

export const generateRecommendation = async (
  soilData: SoilData,
  cropType: string,
  weatherData?: unknown,
  cropAnalysis?: unknown
): Promise<RecommendationResult> => {
  // This function is now handled by the edge function
  // This is kept for type compatibility
  throw new Error('Use the edge function API directly');
};
