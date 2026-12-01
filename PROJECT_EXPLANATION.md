# 🌾 Sustainable Fertilizer Usage Optimizer - Project Explanation

## 📋 Executive Summary

This project is a prototype for exploring soil inputs, weather context, image screening, and transparent rule-based fertilizer calculations. It is not a field-validated agronomic advisory.

The active recommendation endpoint uses fixed rules and crop baselines. A separately evaluated classifier is not connected to the app.

---

## 🎯 Project Goal

**Problem**: Fertilizer selection and use depend on soil tests, crop requirements, and local guidance.

**Prototype approach**: The app displays soil inputs and applies explicit multipliers. It does not claim measured yield or cost improvements.

---

## 🚀 Key Features

### 1. **Smart Soil Analysis**
- **Location lookup**: Requests SoilGrids spatial estimates; availability may vary and estimates are not laboratory measurements
- **Soil Health Card (SHC) upload**: Google Vision OCR extracts text; completeness is not an accuracy score
- **Source comparison**: Compares pH from a Soil Health Card with SoilGrids when both are available; the threshold is provisional and not an agronomic tolerance
- **Fallback system**: Regional sample values are marked as placeholders when APIs are unavailable

**Data fields:**
- Soil type (sandy, loamy, clayey, silty)
- pH and soil organic carbon estimates when SoilGrids returns them
- Available N/P/K values in ppm are editable placeholders unless entered from a compatible soil test
- SoilGrids total nitrogen is not used as available nitrogen; it is a different measurement
- Micronutrient values are demonstration defaults, not measured data

### 2. **Experimental Crop Image Screening**
- **Image validation**: Uses Kindwise Crop.health to check uploaded images for plants/crops
- **Color pattern analysis**: A simple heuristic flags possible visual patterns; it does not identify nutrient deficiencies
- **Limitations**: It is not a diagnosis, has no calibrated confidence score, and does not change fertilizer quantities

### 3. **Weather Integration**
- Requests weather data from OpenWeatherMap when available
- Rainfall and temperature inputs adjust the rule-based calculation
- Timing advice has not been validated in field trials

### 4. **Rule-Based Recommendation Prototype**
- **Rule-based calculation**: Uses database crop baselines or fixed defaults, then applies pH, soil-type, soil-nutrient, and weather multipliers
- **Calculation trace**: Shows baseline values, inputs, multipliers, and final N/P/K quantities
- **Prototype status**: The rules and sustainability index have not been validated in field trials; outputs are not application instructions

---

## 🏗️ Technical Architecture

### **Frontend Stack**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite (fast development and optimized builds)
- **UI Library**:
  - Tailwind CSS (styling)
  - shadcn/ui components
  - Radix UI (accessible primitives)
- **State Management**: React Query (TanStack Query) for server state
- **Routing**: React Router v6
- **Form Handling**: React Hook Form + Zod validation
- **Authentication**: Supabase Auth

### **Backend Stack**
- **BaaS**: Supabase (PostgreSQL database, Edge Functions, Auth)
- **Edge Functions** (Deno runtime):
  - `getFertilizerRecommendation`: Active rule-based recommendation endpoint
  - `extract-soil-health-card`: OCR extraction from SHC images
  - `validate-crop-image`: Kindwise Crop.health validation
  - `get-weather`: Weather data fetching

### **External APIs**
- **SoilGrids API**: Global spatial estimates; beta REST API availability is not guaranteed
- **Google Vision API**: Soil Health Card OCR
- **Kindwise Crop.health**: Crop-image validation
- **OpenWeatherMap API**: Weather data

### **Database Schema** (Supabase)
- `fertilizer_rules`: Crop baseline values used by the active calculation
- `fertilizer_recommendations`: Generated rule-based recommendation records
- `weather_data`: Cached weather responses
- `soil_health`, `crop_analysis`, `image_analysis_cache`, `ml_predictions`,
  `recommendation_logs`, and `profiles`: Other tables represented in the generated
  client schema; not all are used in each recommendation
- Supabase Auth manages user accounts separately from the public profile table

---

## 🔄 Data Flow & User Journey

### **Step 1: Soil Data Collection**
```
User clicks "Get Soil Data" 
  → Browser requests location permission
  → GPS coordinates sent to SoilGrids API
  → Available spatial estimates are returned, or regional placeholders are used
  → Form shows source and defaulted-field warnings
```

**Alternative**: User uploads Soil Health Card image
```
User uploads SHC image
  → Image sent to Supabase Edge Function
  → Google Vision API performs OCR
  → Available text fields are extracted
  → Form is populated for review; missing fields and unit caveats are shown
```

### **Step 2: Crop Image Analysis (Optional)**
```
User uploads crop image
  → Image validated by Kindwise Crop.health
  → Client-side pixel analysis performed
  → Color-pattern screening indicators are calculated
  → Screening output is shown; it is not a diagnosis or fertilizer input
```

### **Step 3: Recommendation Generation**
```
User submits form
  → Weather data requested for location when available
  → Soil values and coordinates sent to the rule-based recommendation endpoint
  → Edge function processes soil parameters, crop baseline, and optional weather
  → Fixed multipliers calculate N/P/K quantities
  → The response includes a rule-by-rule calculation trace
  → Results show the calculation and its limitations; no yield or cost outcome is generated
```

---

## 🧠 Image Screening and Offline Model

### **1. Experimental Crop Image Screening**
- **Color Analysis**: Pixel-level RGB analysis
- **Color-pattern heuristics**:
  - Nitrogen: Detects yellowish pixels (low green, high red)
  - Phosphorus: Detects dark/purple pixels (high blue)
  - Potassium: Detects pale pixels (high brightness, low saturation)
- This screening is not a diagnosis and does not affect the fertilizer calculation.

### **2. Offline Fertilizer-Name Classifier**

The separate dataset classifier predicts a fertilizer-name label, not quantities. Its 14.56% holdout accuracy was below the 14.88% majority-class baseline, so it is not used by the active recommendation endpoint. The repository also contains a separate [`ml-prediction` Edge Function](supabase/functions/ml-prediction/index.ts) with hand-written threshold rules and fixed confidence values; it does not load the evaluated classifier. The deployed function's source has not been compared with the repository. Detailed results are in [docs/model_evaluation.md](docs/model_evaluation.md).

---

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # 48+ shadcn/ui components
│   ├── Layout.tsx      # Main layout wrapper
│   ├── Navigation.tsx  # Navigation bar
│   ├── ProtectedRoute.tsx  # Auth protection
│   └── RecommendationResults.tsx  # Results display
├── pages/              # Page components
│   ├── Home.tsx       # Landing page
│   ├── Recommendation.tsx  # Main recommendation form
│   ├── About.tsx      # About page
│   └── Auth.tsx       # Authentication
├── services/          # Business logic
│   ├── cropAnalysisService.ts    # Image analysis
│   ├── soilHealthService.ts       # Soil data fetching
│   ├── weatherService.ts          # Weather API
│   ├── recommendationEngine.ts    # Recommendation response types
│   ├── SoilGridsService.ts        # SoilGrids API
│   └── imageUtils.ts              # Image processing
├── hooks/             # Custom React hooks
│   ├── useAuth.tsx    # Authentication hook
│   └── use-toast.ts   # Toast notifications
└── integrations/      # External integrations
    └── supabase/      # Supabase client & types

supabase/
├── functions/         # Edge Functions (Deno)
│   ├── generate-recommendation/
│   ├── extract-soil-health-card/
│   ├── validate-crop-image/
│   └── get-weather/
└── migrations/        # Database migrations
```

---

## 🔐 Security & Privacy

- **Environment Variables**: Browser uses a public Supabase key; provider secrets belong in Edge Function secrets
- **Image Processing**: Uploaded soil cards and crop images are sent to their configured OCR/validation providers
- **Server-side Processing**: Provider calls are made from Edge Functions where configured
- **Authentication**: Supabase Auth with protected routes

---

## 📊 Key Metrics & Benefits

The project has no measured user, yield, cost-saving, or environmental-impact results. The classifier evaluation is the only reported model metric; it is not used by the app.

---

## 🛠️ Development Setup

```bash
# Install dependencies
npm install

# Set up environment variables
# Create .env file with:
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

# Run development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

---

## 🎨 UI/UX Highlights

- **Modern Design**: Clean, professional interface with gradient themes
- **Responsive**: Works on desktop, tablet, and mobile
- **Accessible UI primitives**: Uses Radix UI; formal WCAG conformance has not been audited
- **User-Friendly**: 
  - Auto-populated forms from GPS/OCR
  - Real-time validation feedback
  - Progress indicators during analysis
  - Clear error messages
  - Toast notifications for actions

---

## 🔮 Technical Highlights

1. **Type Safety**: Full TypeScript implementation
2. **Performance**: 
   - Vite for fast builds
   - React Query for efficient data fetching
   - Images are sent only to image-screening/OCR services; not to the nutrient calculator
3. **Scalability**: 
   - Supabase Edge Functions for serverless backend
   - Database migrations for schema management
4. **Testing**: Vitest setup with test coverage
5. **Code Quality**: ESLint configuration

---

## 📝 Key Files to Review

### **Frontend:**
- `src/pages/Recommendation.tsx` - Main recommendation form (900+ lines)
- `src/services/cropAnalysisService.ts` - Client-side color heuristics
- `src/services/soilHealthService.ts` - Soil data fetching
- `src/components/RecommendationResults.tsx` - Results display

### **Backend:**
- `supabase/functions/getFertilizerRecommendation/index.ts` - Active rule-based endpoint
- `supabase/functions/extract-soil-health-card/index.ts` - OCR extraction
- `supabase/functions/validate-crop-image/index.ts` - Image validation

---

## 🎓 Technologies Demonstrated

- **Frontend**: React, TypeScript, Tailwind CSS, React Router
- **Backend**: Supabase, Deno Edge Functions
- **APIs**: SoilGrids, Google Vision, Kindwise Crop.health, OpenWeatherMap
- **Modeling**: Offline fertilizer-name classifier evaluated but not used by the active recommendation path; the separate `ml-prediction` function uses hand-written thresholds. Image screening uses heuristics, not a trained diagnostic model
- **Database**: PostgreSQL (via Supabase)
- **DevOps**: Vite, ESLint, Git

---

## 💡 Unique Selling Points

1. **Selected Data Integrations**: SoilGrids, Google Vision, Kindwise Crop.health, and OpenWeatherMap are optional and may be unavailable
2. **Source review**: Shows OCR completeness and a pH comparison when both sources are available
3. **Transparent prototype rules**: The recommendation trace exposes calculation factors
4. **Input Transparency**: Missing values, source limitations, and the calculation trace are surfaced for review
5. **Offline model honesty**: The evaluated classifier is documented but not shipped into recommendations
6. **Validation caveat**: No agronomic or field-performance validation is claimed

---

## 📞 Contact & Support

**Author**: THANUSH H
- GitHub: https://thanushharikumar.github.io
- Email: thanush.hkumar@gmail.com

---

## 🎯 For Reviewers: Key Points to Highlight

1. **Full-stack application** with modern tech stack
2. **Real-world problem** solving for agriculture
3. **Multiple API integrations** (SoilGrids, Google Vision, Kindwise Crop.health, OpenWeatherMap)
4. **Experimental image screening** using client-side color heuristics
5. **Prototype status** with authentication, input validation, and error handling
6. **Well-structured codebase** with TypeScript, proper separation of concerns
7. **User experience** focused with editable inputs, source warnings, and error feedback
8. **Serverless backend** using Supabase Edge Functions; production scale has not been assessed
9. **Prototype flow** from data collection to transparent rule-based calculations
10. **Documentation** and code comments throughout

---

This project demonstrates proficiency in:
- ✅ Full-stack development
- ✅ API integration
- ✅ AI/ML concepts
- ✅ Modern React patterns
- ✅ TypeScript
- ✅ Database design
- ✅ User experience design
- ✅ Problem-solving for real-world applications

