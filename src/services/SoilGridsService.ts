export interface SoilGridResponse {
  properties: {
    layers: Array<{
      name: string;
      depths: Array<{
        depth_interval: string;
        values: { mean: number | null; Q0_05?: number; Q0_95?: number };
      }>;
    }>;
  };
}

export interface SoilGridsData {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  pH: number;
  organicCarbon: number;
  soilType: 'sandy' | 'loamy' | 'clayey' | 'silty';
  availableProperties: {
    pH: boolean;
    organicCarbon: boolean;
    nitrogen: boolean;
  };
  defaultedFields: string[];
}

export class SoilGridsService {
  static async getSoilProperties(
    lat: number, 
    lon: number, 
    variables: string[] = ['phh2o', 'soc', 'clay', 'sand']
  ): Promise<SoilGridResponse> {
    const url = `https://rest.isric.org/soilgrids/v2.0/properties/query`;
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lon.toString(),
      property: variables.join(','),
      depth: '0-5cm',
      value: 'mean'
    });
    
    const resp = await fetch(`${url}?${params.toString()}`);
    if (!resp.ok) {
      throw new Error(`SoilGrids request failed: ${resp.status}`);
    }
    const data: SoilGridResponse = await resp.json();
    return data;
  }

  static mapToSoilData(rawData: SoilGridResponse): SoilGridsData {
    const layers = rawData.properties.layers;

    const defaultedFields: string[] = ['nitrogen'];
    const nitrogen = 200;
    
    // Extract pH (pH * 10)
    const phLayer = layers.find(l => l.name === 'phh2o');
    const phValue = phLayer?.depths.find(d => d.depth_interval === '0-5cm')?.values.mean;
    const pHAvailable = typeof phValue === 'number' && Number.isFinite(phValue);
    const pH = pHAvailable ? phValue / 10 : 6.5;
    if (!pHAvailable) defaultedFields.push('pH');

    // SoilGrids SOC is mapped in dg/kg: divide by 10 for g/kg, then by 10 for percent.
    const ocLayer = layers.find(l => l.name === 'soc');
    const organicCarbonValue = ocLayer?.depths.find(d => d.depth_interval === '0-5cm')?.values.mean;
    const organicCarbonAvailable = typeof organicCarbonValue === 'number' && Number.isFinite(organicCarbonValue);
    const organicCarbon = organicCarbonAvailable ? organicCarbonValue / 100 : 1;
    if (!organicCarbonAvailable) defaultedFields.push('organic carbon');

    // Extract clay percentage
    const clayLayer = layers.find(l => l.name === 'clay');
    const clayValue = clayLayer?.depths.find(d => d.depth_interval === '0-5cm')?.values.mean;
    const clayAvailable = typeof clayValue === 'number' && Number.isFinite(clayValue);
    const clayPercent = (clayAvailable ? clayValue : 200) / 10;

    // Extract sand percentage
    const sandLayer = layers.find(l => l.name === 'sand');
    const sandValue = sandLayer?.depths.find(d => d.depth_interval === '0-5cm')?.values.mean;
    const sandAvailable = typeof sandValue === 'number' && Number.isFinite(sandValue);
    const sandPercent = (sandAvailable ? sandValue : 400) / 10;

    // Determine soil type based on clay and sand percentages
    let soilType: 'sandy' | 'loamy' | 'clayey' | 'silty';
    if (clayPercent > 40) {
      soilType = 'clayey';
    } else if (sandPercent > 50) {
      soilType = 'sandy';
    } else if (sandPercent < 20 && clayPercent < 27) {
      soilType = 'silty';
    } else {
      soilType = 'loamy';
    }
    if (!clayAvailable || !sandAvailable) defaultedFields.push('soil type');

    // Default values for P and K (SoilGrids doesn't provide these directly)
    // These would typically come from local soil testing
    const phosphorus = 15; // Default medium value
    const potassium = 150; // Default medium value
    defaultedFields.push('phosphorus', 'potassium');

    return {
      nitrogen: Math.round(nitrogen),
      phosphorus,
      potassium,
      pH: Number(pH.toFixed(1)),
      organicCarbon: Number(organicCarbon.toFixed(2)),
      soilType,
      availableProperties: {
        pH: pHAvailable,
        organicCarbon: organicCarbonAvailable,
        nitrogen: false,
      },
      defaultedFields
    };
  }

  static async getSoilData(lat: number, lon: number): Promise<SoilGridsData> {
    const rawData = await this.getSoilProperties(lat, lon);
    return this.mapToSoilData(rawData);
  }
}
