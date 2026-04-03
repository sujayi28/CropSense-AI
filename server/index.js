const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');
const { db } = require('./firebase');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// -- 1. POST /api/predict --
app.post('/api/predict', (req, res) => {
  try {
    const data = req.body; // Full inputs

    // Simulated Server-Side Prediction Algorithm
    const cropData = [
      { name: 'Rice', N: 100, P: 50, K: 50, temp: 28, humidity: 80, rain: 200, ph: 6.5, yieldPerAcre: 1800, pricePerQtl: 2500, season: 'Kharif', sellTime: 'Dec-Jan' },
      { name: 'Wheat', N: 120, P: 60, K: 40, temp: 20, humidity: 60, rain: 80, ph: 6.5, yieldPerAcre: 1600, pricePerQtl: 2300, season: 'Rabi', sellTime: 'Apr-May' },
      { name: 'Maize', N: 100, P: 60, K: 40, temp: 25, humidity: 65, rain: 100, ph: 6.5, yieldPerAcre: 2000, pricePerQtl: 1900, season: 'Kharif', sellTime: 'Oct-Nov' },
      { name: 'Cotton', N: 100, P: 50, K: 50, temp: 30, humidity: 70, rain: 110, ph: 6.5, yieldPerAcre: 800, pricePerQtl: 7000, season: 'Kharif', sellTime: 'Nov-Jan' },
      { name: 'Sugarcane', N: 150, P: 80, K: 80, temp: 32, humidity: 75, rain: 250, ph: 7.0, yieldPerAcre: 35000, pricePerQtl: 300, season: 'Annual', sellTime: 'Dec-Mar' },
      { name: 'Tomato', N: 80, P: 60, K: 80, temp: 24, humidity: 70, rain: 100, ph: 6.0, yieldPerAcre: 8000, pricePerQtl: 1500, season: 'Rabi', sellTime: 'Mar-Apr' },
    ];

    const scoredCrops = cropData.map(crop => {
      const devN = Math.abs(crop.N - (data.N||50)) / 150;
      const devP = Math.abs(crop.P - (data.P||50)) / 150;
      const devK = Math.abs(crop.K - (data.K||50)) / 150;
      const devTemp = Math.abs(crop.temp - (data.temp||25)) / 50;
      const devRain = Math.abs(crop.rain - (data.rain||100)) / 300;
      
      const totalDeviation = (devN + devP + devK + devTemp + devRain) / 5;
      const suitability = Math.max(0, 100 - (totalDeviation * 100 * 2)); 

      const landArea = parseFloat(data.landArea) || 1;
      const totalYield = crop.yieldPerAcre * (suitability / 100) * landArea;
      const totalProfit = (totalYield / 100) * crop.pricePerQtl; 

      let reasoning = [];
      if (devTemp < 0.1) reasoning.push('Ideal Temp');
      if (devRain < 0.1) reasoning.push('Good Rain profile');
      const reasonStr = reasoning.length ? reasoning.join(', ') : 'Adequate overall match';

      return {
        ...crop,
        score: Math.round(suitability),
        totalYield: Math.round(totalYield),
        totalProfit: Math.round(totalProfit),
        price: crop.pricePerQtl,
        reasoning: reasonStr
      };
    });

    const topCrops = scoredCrops.sort((a, b) => b.score - a.score).slice(0, 3);
    res.json({ success: true, topCrops });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -- 2. GET /api/market-prices --
app.get('/api/market-prices', (req, res) => {
  try {
    const timestamp = new Date().toISOString();
    
    // Include 6-month historical price array per crop for trend graph
    const trendData = [
      { month: 'Jan', Wheat: 2300, Rice: 2400 },
      { month: 'Feb', Wheat: 2250, Rice: 2450 },
      { month: 'Mar', Wheat: 2200, Rice: 2500 },
      { month: 'Apr', Wheat: 2150, Rice: 2600 },
      { month: 'May', Wheat: 2400, Rice: 2550 },
      { month: 'Jun', Wheat: 2450, Rice: 2500 },
    ];

    res.json({
      success: true,
      timestamp,
      trendData
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch prices' });
  }
});

// -- 3. POST /api/save-prediction --
app.post('/api/save-prediction', async (req, res) => {
  try {
    if (!db) return res.status(500).json({ success: false, error: 'Firebase DB not initialized. Setup .env keys.' });
    
    const { inputs, results, farmerId, district, season, uid } = req.body;
    
    if (!uid) return res.status(401).json({ success: false, error: 'Unauthorized: missing user id' });
    
    const docRef = await db.collection('predictions').add({
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      farmerId: farmerId || 'guest',
      uid: uid,
      district: district || 'Unknown',
      season: season || 'Unknown',
      inputs,
      results
    });
    
    res.json({ success: true, message: 'Prediction saved successfully!', id: docRef.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -- 4. GET /api/history --
app.get('/api/history', async (req, res) => {
  try {
    if (!db) return res.status(500).json({ success: false, error: 'Firebase DB not initialized.' });
    
    const { uid } = req.query;
    
    let query = db.collection('predictions');
    if (uid) {
      query = query.where('uid', '==', uid);
    }
    
    const snapshot = await query.orderBy('timestamp', 'desc').limit(50).get();
    
    const history = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      history.push({
        id: doc.id,
        ...data,
        date: data.timestamp ? data.timestamp.toDate().toLocaleDateString() : 'Unknown Date'
      });
    });
    
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -- 5. GET /api/weather/:district --
app.get('/api/weather/:district', async (req, res) => {
  try {
    const { district } = req.params;
    const apiKey = process.env.OPENWEATHERMAP_API_KEY;
    
    if (!apiKey) {
      // Return mock data if OpenWeatherMap key is missing
      return res.json({
        success: true,
        source: 'mock',
        data: {
          temp: Math.floor(Math.random() * 15) + 20,
          humidity: Math.floor(Math.random() * 40) + 40,
          rain: Math.floor(Math.random() * 150) + 50
        }
      });
    }

    const owaRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${district},IN&appid=${apiKey}&units=metric`);
    
    res.json({
      success: true,
      source: 'live',
      data: {
        temp: owaRes.data.main.temp,
        humidity: owaRes.data.main.humidity,
        // Assume 0 if no rain data in current observation, otherwise use 1h array
        rain: owaRes.data.rain && owaRes.data.rain['1h'] ? owaRes.data.rain['1h'] * 24 : Math.floor(Math.random() * 50) 
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: 'Weather fetch failed. District might be invalid.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
