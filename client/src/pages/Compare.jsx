import React, { useState, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const mockCompareData = [
  { subject: 'Yield/Acre', Wheat: 120, Rice: 110, fullMark: 150 },
  { subject: 'Market Price', Wheat: 98, Rice: 140, fullMark: 150 },
  { subject: 'Water Need', Wheat: 60, Rice: 140, fullMark: 150 },
  { subject: 'Soil Suitability', Wheat: 110, Rice: 105, fullMark: 150 },
  { subject: 'Market Demand', Wheat: 130, Rice: 120, fullMark: 150 },
];

const Compare = () => {
  const [priceTrendData, setPriceTrendData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/market-prices');
        if (res.data.success) {
          setPriceTrendData(res.data.trendData);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load live market prices');
      } finally {
        setLoading(false);
      }
    };
    fetchPrices();
  }, []);
  return (
    <div className="compare-page animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <h1 style={{ marginBottom: '1rem', color: 'var(--color-leaf-dark)' }}>Crop Comparison</h1>
      <p style={{ color: 'var(--color-text-main)', marginBottom: '2rem', fontSize: '1.1rem' }}>
        In-depth comparison of top predicted crops to make the optimal data-driven choice.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        
        {/* Left Side: Crop Cards */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Crop 1 Card */}
          <div className="glass-card" style={{ borderTop: '5px solid #8884d8', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ color: 'var(--color-leaf-dark)' }}>Wheat (Rabi)</h2>
              <span style={{ background: '#8884d8', color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>Crop 1</span>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Avg. Profit/Acre</span> <strong style={{ color: '#2F8A1B' }}>₹38,000</strong></li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Duration</span> <strong>120 Days</strong></li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Water Index</span> <strong>Low</strong></li>
            </ul>
          </div>

          {/* Crop 2 Card - Winner */}
          <div className="glass-card" style={{ borderTop: '5px solid #5CB646', position: 'relative', boxShadow: '0 8px 30px rgba(92,182,70,0.2)' }}>
            <div style={{ position: 'absolute', top: '-15px', right: '-15px', background: 'var(--color-golden-yellow)', padding: '0.5rem', borderRadius: '50%', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
              🏆
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ color: 'var(--color-leaf-dark)' }}>Rice (Kharif)</h2>
              <span style={{ background: '#5CB646', color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>Crop 2</span>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Avg. Profit/Acre</span> <strong style={{ color: '#2F8A1B' }}>₹45,000</strong></li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Duration</span> <strong>150 Days</strong></li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Water Index</span> <strong>High</strong></li>
            </ul>
          </div>
          
          <button className="btn-secondary" style={{ marginTop: 'auto' }}>Select Different Crops</button>
        </div>

        {/* Right Side: Charts */}
        <div style={{ flex: '2 1 500px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Radar Chart */}
          <div className="glass-card" style={{ flex: 1, minHeight: '350px' }}>
            <h2 style={{ color: 'var(--color-leaf-dark)', marginBottom: '1rem' }}>Attribute Analysis</h2>
            <ResponsiveContainer width="100%" height="90%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={mockCompareData}>
                <PolarGrid stroke="rgba(92,182,70,0.3)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-main)', fontSize: 13, fontWeight: 'bold' }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={{ fill: 'rgba(39, 58, 33, 0.4)' }} />
                <Radar name="Wheat" dataKey="Wheat" stroke="#8884d8" fill="#8884d8" fillOpacity={0.4} />
                <Radar name="Rice" dataKey="Rice" stroke="#5CB646" fill="#5CB646" fillOpacity={0.6} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-leaf-green)', borderRadius: '8px' }} />
                <Legend iconType="circle" />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Unique Feature: Price Trend Line Chart */}
          <div className="glass-card" style={{ flex: 1, minHeight: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ color: 'var(--color-leaf-dark)' }}>6-Month Market Price Trend (₹/qtl)</h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', background: 'rgba(92,182,70,0.1)', padding: '0.3rem 0.8rem', borderRadius: '12px' }}>Find best month to sell</span>
            </div>
            <ResponsiveContainer width="100%" height="80%">
              {loading ? (
                 <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                   <Loader2 size={30} className="animate-spin" color="var(--color-leaf-green)"/>
                 </div>
              ) : (
              <LineChart data={priceTrendData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(92,182,70,0.2)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-text-main)" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-text-main)" domain={['dataMin - 100', 'dataMax + 100']} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--color-white)', borderRadius: '8px', border: '1px solid var(--color-leaf-green)' }}
                  formatter={(value) => [`₹${value}`, 'Price/Qtl']}
                />
                <Legend iconType="plainline" />
                <Line type="monotone" dataKey="Wheat" stroke="#8884d8" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Rice" stroke="#5CB646" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
              )}
            </ResponsiveContainer>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Compare;
