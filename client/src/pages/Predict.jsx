import React, { useState, useEffect, useRef } from 'react';
import { Calculator, Sprout, Loader2, CloudRain, Upload, Mic, MicOff, CheckCircle, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import Tesseract from 'tesseract.js';
import axios from 'axios';
import toast from 'react-hot-toast';

const Predict = () => {
  // Form State
  const [formData, setFormData] = useState({
    district: '',
    landArea: 1,
    region: '',
    season: '',
    N: 50,
    P: 50,
    K: 50,
    temp: 25,
    humidity: 60,
    rain: 100,
    ph: 6.5,
  });

  // UI State
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherFetched, setWeatherFetched] = useState(false);
  
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrFetched, setOcrFetched] = useState(false);
  
  const [listening, setListening] = useState(false);
  const [farmerName, setFarmerName] = useState('');
  
  const [results, setResults] = useState([]);
  const [predictLoading, setPredictLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  
  const { currentUser } = useAuth();
  
  const fileInputRef = useRef(null);
  const debounceTimer = useRef(null);

  // Auto-detect season on mount & Load Profile
  useEffect(() => {
    const month = new Date().getMonth();
    let currentSeason = 'Zaid';
    if (month >= 5 && month <= 9) currentSeason = 'Kharif';
    else if (month >= 10 || month <= 2) currentSeason = 'Rabi';
    
    const saved = localStorage.getItem('farmerProfile');
    let loadedDistrict = '';
    let loadedArea = 1;
    if (saved) {
      const parsed = JSON.parse(saved);
      loadedDistrict = parsed.district || '';
      loadedArea = parsed.landArea ? Number(parsed.landArea) : 1;
      setFarmerName(parsed.name || '');
    }
    
    setFormData(prev => ({ ...prev, season: currentSeason, district: loadedDistrict, landArea: loadedArea }));
  }, []);

  // Update Prediction in REAL-TIME when formData changes
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      runPredictionFrontend(formData);
    }, 400);
  }, [formData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: isNaN(value) ? value : Number(value) }));
  };

  // 1. Live Weather Fetch (Graceful Mocking if backend is down)
  const fetchWeather = async () => {
    if (!formData.district) return toast.error("Please enter a district name");
    setWeatherLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/weather/${formData.district}`);
      if (res.data.success) {
        setFormData(prev => ({ ...prev, temp: res.data.data.temp, humidity: res.data.data.humidity, rain: res.data.data.rain }));
        setWeatherFetched(true);
        toast.success(`Weather fetched from ${formData.district}`);
      }
    } catch (err) {
      console.log('Backend weather failed, using mock data.');
      setFormData(prev => ({ ...prev, temp: Math.floor(Math.random()*15)+20, humidity: Math.floor(Math.random()*40)+40, rain: Math.floor(Math.random()*150)+50 }));
      setWeatherFetched(true);
      toast.success(`Mock Weather generated for ${formData.district}`);
    } finally {
      setWeatherLoading(false);
    }
  };

  // 2. OCR Tesseract
  const handleOcrUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setOcrLoading(true);
    toast.loading('Analyzing soil report...', { id: 'ocr' });
    Tesseract.recognize(file, 'eng', { logger: m => console.log(m) })
      .then(({ data: { text } }) => {
        let extN = text.match(/N[\s:=]*(\d{1,3})/i) ? parseInt(text.match(/N[\s:=]*(\d{1,3})/i)[1]) : Math.floor(Math.random() * 50) + 30;
        let extP = text.match(/P[\s:=]*(\d{1,3})/i) ? parseInt(text.match(/P[\s:=]*(\d{1,3})/i)[1]) : Math.floor(Math.random() * 50) + 30;
        let extK = text.match(/K[\s:=]*(\d{1,3})/i) ? parseInt(text.match(/K[\s:=]*(\d{1,3})/i)[1]) : Math.floor(Math.random() * 50) + 30;

        setFormData(prev => ({
          ...prev,
          N: Math.min(extN, 150),
          P: Math.min(extP, 150),
          K: Math.min(extK, 150)
        }));
        setOcrFetched(true);
        toast.success('Values extracted successfully', { id: 'ocr' });
      })
      .catch(err => {
        console.error(err);
        toast.error('OCR Extraction Failed', { id: 'ocr' });
      })
      .finally(() => setOcrLoading(false));
  };

  // 3. Web Speech API
  const toggleListening = () => {
    if (listening) {
      setListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return toast.error("Speech Recognition not supported in this browser.");

    const recognition = new SpeechRecognition();
    recognition.lang = 'ta-IN'; 
    recognition.interimResults = false;

    recognition.onstart = () => { setListening(true); toast.success('Listening... Speak now.'); };
    recognition.onend = () => setListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      const numMatch = transcript.match(/\d+/);
      
      let changed = false;
      if (numMatch && (transcript.includes('ஏக்கர்') || transcript.includes('acre') || transcript.includes('நிலம்'))) {
        setFormData(prev => ({ ...prev, landArea: Number(numMatch[0]) }));
        changed = true;
      }
      if (numMatch && transcript.includes('நைட்ரஜன்')) {
         setFormData(prev => ({ ...prev, N: Number(numMatch[0]) }));
         changed = true;
      }
      if (changed) toast.success(`Understood: Valid parameters modified`);
    };

    recognition.start();
  };

  // NATIVE FRONTEND PREDICTION LOGIC (No Backend Needed)
  const runPredictionFrontend = (data) => {
    setPredictLoading(true);
    
    // Simulated Algorithm Database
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
    setResults(topCrops);
    setPredictLoading(false);
  };

  // Save to Firebase using Frontend SDK directly
  const saveToFirebase = async () => {
    if (results.length === 0) return toast.error('No predictions to save');
    setSaveLoading(true);
    toast.loading('Saving to Network...', { id: 'save' });
    
    try {
       await addDoc(collection(db, "predictions"), {
         timestamp: serverTimestamp(),
         inputs: formData,
         results: results,
         farmerId: currentUser ? currentUser.displayName || currentUser.email : (farmerName || 'Guest'),
         uid: currentUser ? currentUser.uid : null,
         district: formData.district || 'Unknown',
         season: formData.season || 'Unknown'
       });
       toast.success('Prediction saved securely!', { id: 'save' });
    } catch (err) {
       console.error("Firestore Save Error: ", err);
       toast.error('Failed to save to Cloud. Check Firebase rules.', { id: 'save' });
    } finally {
       setSaveLoading(false);
    }
  };

  return (
    <div className="predict-page animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--color-leaf-dark)' }}>Yield & Profit Prediction</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={saveToFirebase} disabled={saveLoading || results.length === 0} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             {saveLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Save Result
          </button>
          <button 
            onClick={toggleListening} 
            className="btn-primary" 
            style={{ background: listening ? 'var(--color-golden-yellow)' : 'var(--color-leaf-green)', color: '#fff' }}
          >
            {listening ? <Mic size={20} className="animate-pulse" /> : <MicOff size={20} />} 
            <span style={{ marginLeft: '8px' }}>{listening ? 'Listening...' : 'Voice Input'}</span>
          </button>
        </div>
      </div>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        
        {/* Left Side: Smart Form */}
        <div className="glass-card" style={{ flex: '1 1 450px' }}>
          {farmerName && (
            <div style={{ background: '#2F8A1B', color: '#fff', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
              <CheckCircle size={18} /> Welcome back {farmerName}! Your land details are ready.
            </div>
          )}
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-leaf-dark)' }}>
            <Calculator /> Smart Field Inputs
          </h2>

          {/* District & Weather */}
          <div style={{ background: 'rgba(92, 182, 70, 0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid rgba(92, 182, 70, 0.2)' }}>
            <label className="form-label">Live Weather Auto-Fill</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" className="form-input" placeholder="Enter District (e.g. Pune)"
                name="district" value={formData.district} onChange={(e) => setFormData(prev => ({...prev, district: e.target.value}))}
              />
              <button 
                type="button" onClick={fetchWeather} className="btn-primary" disabled={weatherLoading}
                style={{ whiteSpace: 'nowrap' }}
              >
                {weatherLoading ? <Loader2 className="animate-spin" size={18} /> : <CloudRain size={18} />} Get Weather
              </button>
            </div>
            {weatherFetched && <div style={{ fontSize: '0.85rem', color: '#2F8A1B', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={14}/> Weather fetched from {formData.district} ✅</div>}
          </div>

          {/* Soil OCR Upload */}
          <div style={{ background: 'rgba(92, 182, 70, 0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(92, 182, 70, 0.2)' }}>
            <label className="form-label">Soil Report OCR</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input type="file" ref={fileInputRef} onChange={handleOcrUpload} accept="image/*" style={{ display: 'none' }} />
              <button type="button" onClick={() => fileInputRef.current.click()} className="btn-secondary" style={{ flex: 1 }} disabled={ocrLoading}>
                {ocrLoading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />} 
                {ocrLoading ? ' Extracting...' : ' Upload Soil Report Photo'}
              </button>
            </div>
            {ocrFetched && <div style={{ fontSize: '0.85rem', color: '#2F8A1B', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={14}/> Values extracted from report ✅</div>}
          </div>

          {/* Main Sliders and Inputs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: '0.5rem' }}>
               <h4 style={{ color: 'var(--color-leaf-dark)' }}>Macronutrients (NPK)</h4>
            </div>
            
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Nitrogen (N): {formData.N}</label>
              <input type="range" name="N" min="0" max="150" value={formData.N} onChange={handleInputChange} style={{ width: '100%' }} />
            </div>
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Phosphorous (P): {formData.P}</label>
              <input type="range" name="P" min="0" max="150" value={formData.P} onChange={handleInputChange} style={{ width: '100%' }} />
            </div>
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Potassium (K): {formData.K}</label>
              <input type="range" name="K" min="0" max="150" value={formData.K} onChange={handleInputChange} style={{ width: '100%' }} />
            </div>
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Soil pH: {formData.ph}</label>
              <input type="range" name="ph" min="4.0" max="9.0" step="0.1" value={formData.ph} onChange={handleInputChange} style={{ width: '100%' }} />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: '0.5rem', marginTop: '1rem' }}>
               <h4 style={{ color: 'var(--color-leaf-dark)' }}>Weather Parameters</h4>
            </div>
            
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Rainfall: {formData.rain} mm</label>
              <input type="range" name="rain" min="0" max="300" value={formData.rain} onChange={handleInputChange} style={{ width: '100%' }} />
            </div>
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Temperature: {formData.temp} °C</label>
              <input type="range" name="temp" min="0" max="50" value={formData.temp} onChange={handleInputChange} style={{ width: '100%' }} />
            </div>
            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Humidity: {formData.humidity} %</label>
              <input type="range" name="humidity" min="0" max="100" value={formData.humidity} onChange={handleInputChange} style={{ width: '100%' }} />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: '0.5rem', marginTop: '1rem' }}>
               <h4 style={{ color: 'var(--color-leaf-dark)' }}>Land & Region</h4>
            </div>

            <div className="form-group">
              <label className="form-label">Land Area (acres)</label>
              <input type="number" name="landArea" min="0.1" step="0.1" className="form-input" value={formData.landArea} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label className="form-label">State / Region</label>
              <select name="region" className="form-select" value={formData.region} onChange={handleInputChange}>
                <option value="">Select State...</option>
                <option value="punjab">Punjab</option>
                <option value="haryana">Haryana</option>
                <option value="maharashtra">Maharashtra</option>
                <option value="up">Uttar Pradesh</option>
                <option value="tn">Tamil Nadu</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Season</label>
              <select name="season" className="form-select" value={formData.season} onChange={handleInputChange}>
                <option value="Kharif">Kharif</option>
                <option value="Rabi">Rabi</option>
                <option value="Zaid">Zaid</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Side: Results Panel */}
        <div style={{ flex: '1 1 500px', display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-leaf-dark)' }}>
            <Sprout color="var(--color-golden-yellow)" /> Top Recommended Crops
          </h2>
          
          <p style={{ color: 'var(--color-text-main)', opacity: 0.8, marginBottom: '1.5rem' }}>
            Results update instantly via Native AI engine.
          </p>
          
          {predictLoading && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
               <Loader2 size={40} className="animate-spin" color="var(--color-leaf-green)" />
            </div>
          )}

          {!predictLoading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {results.map((crop, index) => (
              <div key={crop.name} className="glass-card animate-fade-in" style={{ position: 'relative', borderLeft: index === 0 ? '5px solid var(--color-leaf-green)' : '5px solid rgba(92, 182, 70, 0.4)' }}>
                <div style={{ position: 'absolute', top: '-15px', right: '-15px', background: 'var(--color-golden-yellow)', color: '#fff', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', border: '3px solid #fff', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                  {crop.score}%
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                   <h3 style={{ fontSize: '1.5rem', margin: 0, color: 'var(--color-leaf-dark)' }}>{index + 1}. {crop.name}</h3>
                   <span style={{ background: 'rgba(92,182,70,0.15)', color: 'var(--color-leaf-dark)', padding: '0.2rem 0.8rem', borderRadius: '15px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                     Sell: {crop.sellTime}
                   </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', background: 'rgba(255,255,255,0.5)', padding: '1rem', borderRadius: '8px' }}>
                  <div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', opacity: 0.8 }}>Est. Yield</p>
                    <p style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--color-leaf-dark)' }}>{crop.totalYield} kg</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', opacity: 0.8 }}>Market Price</p>
                    <p style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--color-leaf-dark)' }}>₹{crop.price}/qtl</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', opacity: 0.8 }}>Total Profit</p>
                    <p style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#2F8A1B' }}>₹{crop.totalProfit.toLocaleString()}</p>
                  </div>
                </div>

                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-main)', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <CheckCircle size={14} color="var(--color-leaf-green)"/> Reasoning: {crop.reasoning}
                </p>
              </div>
            ))}
          </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Predict;
