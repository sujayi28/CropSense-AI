# CropSense AI 🌾

An intelligent, full-stack Agriculture Yield & Profit Prediction System built for farmers to plan their seasonal growth dynamically.

## Screenshots
*(Insert Screenshots Here)*

## Unique Features
- **Live Weather Auto-Fill**: Proxies OpenWeatherMap API to auto-fill inputs with a single click.
- **Soil Report OCR Extraction**: Uses Tesseract.js to read NPK values directly off physical soil test reports.
- **Voice Commands (Tamil/Eng)**: Connects to Web Speech API to input data by talking natively.
- **Real-Time Recommendation Engine**: Instant sliding calculations. No manual submit buttons required.
- **6-Month Price Trend Analyzer**: Shows market prediction charts mapping out the exact best month to sell per crop.
- **Continuous Historical Tracking**: Maps past prediction metrics against current yields showcasing farmer efficiency improvement over time.

## Tech Stack
- **Frontend**: Vite + React, Vanilla CSS (Glassmorphism design), Recharts, Tesseract.js, Lucide Icons.
- **Backend**: Node.js + Express.
- **Database**: Firebase (Firestore) for persistent predictions and metrics.

## Setup Instructions

### 1. Backend Setup
```bash
cd server
npm install
```
Rename `.env.example` to `.env` and fill out your Firebase and OpenWeatherMap credentials.
Start the backend server:
```bash
node index.js
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

Open `localhost:5173` to interact with CropSense AI!
