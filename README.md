# Nutri-Grow Guide

Prototype for exploring soil inputs, weather context, image screening, and transparent rule-based fertilizer calculations.

**Repository:** [thanushharikumar/nutri-grow-guide](https://github.com/thanushharikumar/nutri-grow-guide)

## 🚀 Features

- **Soil Health Analysis**: SoilGrids spatial estimates and Soil Health Card OCR; values may be unavailable or incomplete
- **Optional Location Lookup**: Requests location-based SoilGrids estimates; values are not lab measurements
- **Experimental Image Screening**: Client-side color heuristics; not a crop diagnosis
- **Rule-based Recommendations**: Explicit N/P/K multipliers; not a field-validated advisory

## Model evaluation

The offline fertilizer-name classifier scored **14.56%** holdout accuracy versus a **14.88%** majority-class baseline on 8,000 rows and eight input features. It predicts labels, not application quantities, and is not used by the active recommendation endpoint. This repository's separate [`ml-prediction` function](supabase/functions/ml-prediction/index.ts) uses hand-written threshold rules and fixed confidence values; it does not load that evaluated classifier. The deployed function's source has not been compared with this repository. See the [full evaluation and leakage checks](docs/model_evaluation.md).

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase
- **Image Screening**: Kindwise Crop.health validation plus client-side color heuristics
- **Soil Health Card OCR**: Google Vision text extraction
- **Weather**: OpenWeatherMap via a Supabase Edge Function

## 📦 Installation
```bash
# Clone repository
git clone https://github.com/thanushharikumar/nutri-grow-guide.git
cd nutri-grow-guide

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

## 📱 Core Services

### Soil Health Service
Fetches SoilGrids data for browser geolocation, or extracts available fields from an uploaded Soil Health Card.

**Returns:**
- Soil Type
- pH Level
- Available nitrogen, phosphorus, and potassium as editable placeholders unless supplied in compatible units by a soil test; SoilGrids total nitrogen is not used as available nitrogen
- Organic Carbon (%)
- Data-source and placeholder metadata

### Crop Image Screening
Kindwise Crop.health validates uploaded plant images; simple client-side color heuristics then flag possible visual patterns. This is not a diagnosis and does not produce a calibrated deficiency confidence score.

## 🎨 Project Structure
```
src/
├── components/                         # React UI and calculation results
├── pages/                              # Home, About, Auth, Recommendation
├── services/                           # Soil, weather, image, recommendation calls
│   ├── SoilGridsService.ts
│   ├── soilHealthService.ts
│   ├── imageUtils.ts
│   └── recommendationEngine.ts         # Result types; calculation runs in Edge Function
├── integrations/supabase/              # Supabase client and generated types
└── main.tsx                            # Application entry point

supabase/functions/
├── getFertilizerRecommendation/         # Active rule-based calculation
├── extract-soil-health-card/            # Soil Health Card OCR
├── validate-crop-image/                 # Crop-image validation
└── get-weather/                         # Weather retrieval and cache
```

## 📖 API Documentation

### Soil Health API
```typescript
getSoilHealthData(coordinates: {lat: number, lon: number}): Promise<SoilData>

Response:
{
  soilType: string,
  pH: number,
  nitrogen: number,
  phosphorus: number,
  potassium: number,
  organicCarbon: number,
  dataSource: string,
  defaultedFields: string[]
}
```

### Crop Image Screening
```typescript
analyzeCropImage(imageFile: File): Promise<CropAnalysisResult>

Response:
{
  cropHealth: 'excellent' | 'good' | 'fair' | 'poor',
  deficiencies: Array<{
    nutrient: string,
    severity: 'low' | 'moderate' | 'high',
    symptoms: string[]
  }>,
  recommendations: string[]
}
```


### Vercel
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

### Custom Server
```bash
npm run build
# Serve the dist/ folder with any static hosting
```

## 🚀 Usage

1. **Get Soil Analysis**
   - Click "Fetch from SHC" button
   - Allow location access when prompted
   - View soil parameters and card number

2. **Analyze Crop Image**
   - Click "Upload Crop Image"
   - Select a clear image of your crop
   - Review the experimental color-pattern screening
   - Confirm possible concerns with field inspection or lab testing

## 🔒 Security

- Environment variables are used for sensitive data
- No API keys are exposed in the frontend
- Image processing is done client-side for privacy

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👤 Author

THANUSH H
- GitHub:https://thanushharikumar.github.io
- Email: thanush.hkumar@gmail.com

## 🙏 Acknowledgments

- Soil Health Card (SHC) Database Initiative
- Agricultural research community
- Open-source contributors

---

