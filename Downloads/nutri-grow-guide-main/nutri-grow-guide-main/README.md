# 🌾 NutriGrow Guide

NutriGrow Guide is an AI-powered farm recommendation platform that helps farmers optimize fertilizer usage by combining soil health data, crop image analysis, weather conditions, and agronomic intelligence.

Live project:
- GitHub: https://github.com/thanushharikumar/nutri-grow-guide
- Portfolio: https://thanushharikumar.github.io

## Overview

This application is designed to support precision agriculture by helping users:

- analyze soil fertility from Soil Health Card data
- detect nutrient deficiencies from crop images
- fetch live weather conditions for target locations
- generate fertilizer recommendations based on crop requirements and sustainability goals
- track recommendations with an AI-assisted decision workflow

## Key Features

- Soil Health Card upload and extraction
- GPS-based or manually supplied location analysis
- Real-time weather integration through OpenWeatherMap
- AI-assisted crop image validation and deficiency detection
- Fertilizer planning with N, P, and K recommendations
- Sustainability scoring and suggestion summaries
- Supabase-based auth and backend function workflow
- ML-ready recommendation rules for fertilizer optimization

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- Backend: Supabase
- AI/Insights: Google Vision OCR, Kindwise crop validation, ML recommendation rules
- Weather: OpenWeatherMap API
- Deployment: Vercel, Netlify, or any static hosting platform

## Project Structure

```text
.
├── src/
│   ├── components/
│   ├── hooks/
│   ├── integrations/
│   ├── pages/
│   ├── services/
│   ├── App.tsx
│   └── main.tsx
├── supabase/
│   ├── functions/
│   └── migrations/
├── public/
├── API_INTEGRATION_GUIDE.md
├── COST_CALCULATION_GUIDE.md
├── PROJECT_EXPLANATION.md
├── README_ML_DEPLOYMENT.md
├── train_models_with_export.py
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── README.md
```

## Installation

```bash
git clone https://github.com/thanushharikumar/nutri-grow-guide.git
cd nutri-grow-guide
npm install
npm run dev
```

## Environment Setup

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://bkqzrfuyjugegxcqxwuo.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_USE_LOCAL_FUNCTIONS=false
```

### Required backend secrets for Supabase Edge Functions

These should be configured in the Supabase dashboard under Project Settings → Edge Functions → Secrets:

```env
GOOGLE_VISION_API_KEY=your-google-vision-key
KINDWISE_API_KEY=your-kindwise-key
OPENWEATHER_API_KEY=your-openweather-key
```

## How the App Works

1. User signs in and opens the recommendation flow.
2. Location access or coordinates are used to fetch weather data.
3. A Soil Health Card image is uploaded and processed for nutrient extraction.
4. Crop condition is analyzed using image validation and deficiency detection.
5. The system combines the soil, crop, and weather inputs to produce fertilizer recommendations.
6. Proposed NPK recommendations and sustainability insights are displayed to the farmer.

## Main Services

### Soil Health Service
Handles parsing of Soil Health Card data and extracts values such as:

- soil type
- pH
- nitrogen
- phosphorus
- potassium
- organic carbon
- card metadata

### Weather Service
Fetches location-based weather conditions that influence fertilizer timing and application efficiency.

### Crop Analysis Service
Validates crop images and detects signs of nutrient stress or deficiency using an AI-based workflow.

### Recommendation Engine
Generates fertilizer suggestions based on the combination of:

- crop nutrient requirement
- soil nutrient status
- weather context
- sustainability objectives

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
```

Upload the generated `dist/` folder to Netlify.

### Static Hosting

```bash
npm run build
```

Then serve the `dist/` folder through any static hosting provider.

## Documentation

Additional project references:

- `API_INTEGRATION_GUIDE.md` — API integrations and environment configuration
- `PROJECT_EXPLANATION.md` — architecture and business context
- `README_ML_DEPLOYMENT.md` — ML model export and deployment workflow
- `COST_CALCULATION_GUIDE.md` — recommendation calculation notes

## Contributing

Contributions are welcome. Please use a feature branch and open a pull request for review.

```bash
git checkout -b feature/my-update
git commit -m "Add my update"
git push origin feature/my-update
```

## Author

Thanush H

- GitHub: https://github.com/thanushharikumar
- Portfolio: https://thanushharikumar.github.io
- Email: thanush.hkumar@gmail.com

## Acknowledgements

- Soil Health Card initiative
- OpenWeatherMap
- Supabase
- Open-source agricultural and AI communities

---

