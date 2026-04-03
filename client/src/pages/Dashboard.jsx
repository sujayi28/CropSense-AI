import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, TrendingUp, Calendar, ArrowRight, BarChart3 } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import SeasonalBanner from '../components/SeasonalBanner';

const topCropsData = [
  { name: 'Sugarcane', profit: 125000 },
  { name: 'Cotton', profit: 95000 },
  { name: 'Wheat', profit: 82000 },
  { name: 'Maize', profit: 68000 },
  { name: 'Mustard', profit: 54000 },
];

const plantingCalendar = [
  { month: 'Jan', crops: ['Wheat (Harvest)', 'Sugarcane (Plant)'] },
  { month: 'Feb', crops: ['Mustard (Harvest)'] },
  { month: 'Mar', crops: ['Tomato (Plant) '] },
  { month: 'Apr', crops: ['Cotton (Prep) '] },
  { month: 'May', crops: ['Cotton (Plant) '] },
  { month: 'Jun', crops: ['Rice (Nursery)'] },
  { month: 'Jul', crops: ['Rice (Transplant)'] },
  { month: 'Aug', crops: ['Maize (Growth)'] },
  { month: 'Sep', crops: ['Cotton (Harvest)'] },
  { month: 'Oct', crops: ['Wheat (Sowing)'] },
  { month: 'Nov', crops: ['Mustard (Sowing)'] },
  { month: 'Dec', crops: ['Chickpea (Growth)'] },
];

const Dashboard = () => {
  const currentMonth = new Date().getMonth();

  return (
    <div className="dashboard-page animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div className="hero-section" style={{ position: 'relative', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
           <h1>Dashboard</h1>
           <p style={{ color: 'var(--color-leaf-dark)', fontSize: '1.2rem' }}>
             Overview of your farming analytics.
           </p>
        </div>
        <div style={{ background: 'rgba(92, 182, 70, 0.1)', padding: '0.8rem 1.5rem', borderRadius: '30px', border: '1px solid var(--color-leaf-green)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
           <span style={{ position: 'relative', display: 'flex', height: '12px', width: '12px' }}>
             <span className="animate-ping" style={{ position: 'absolute', height: '100%', width: '100%', borderRadius: '50%', background: 'var(--color-leaf-green)', opacity: 0.7 }}></span>
             <span style={{ position: 'relative', borderRadius: '50%', height: '12px', width: '12px', background: '#2F8A1B' }}></span>
           </span>
           <span style={{ fontWeight: 'bold', color: 'var(--color-leaf-dark)' }}>Field Status: Good 🌾</span>
        </div>
      </div>

      <SeasonalBanner />

      <div className="grid-cards">
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ color: 'var(--color-leaf-dark)' }}>Total Predictions</h3>
              <div className="stat-value">12</div>
              <p style={{ color: 'var(--color-text-main)', opacity: 0.8, fontSize: '0.9rem', marginTop: '0.5rem' }}>Saved in your history</p>
            </div>
            <BarChart3 color="var(--color-sky-blue)" size={32} />
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ color: 'var(--color-leaf-dark)' }}>Best Crop This Season</h3>
              <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>Wheat <span style={{ fontSize: '2rem' }}>🌾</span></div>
              <p style={{ color: 'var(--color-text-main)', opacity: 0.8, fontSize: '0.9rem', marginTop: '0.5rem' }}>High market demand currently</p>
            </div>
            <Sprout color="var(--color-leaf-green)" size={32} />
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ color: 'var(--color-leaf-dark)' }}>Avg Profit Estimate</h3>
              <div className="stat-value">₹81,400</div>
              <p style={{ color: 'var(--color-text-main)', opacity: 0.8, fontSize: '0.9rem', marginTop: '0.5rem' }}>Per acre analysis</p>
            </div>
            <TrendingUp color="var(--color-golden-yellow)" size={32} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginBottom: '2rem' }}>
        {/* Bar Chart: Top 5 Crops */}
        <div className="glass-card" style={{ flex: '1 1 500px' }}>
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-leaf-dark)' }}>Top 5 Crops by Estimated Profit</h2>
          <div className="chart-container" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCropsData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(92,182,70,0.2)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--color-text-main)" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-text-main)" tickFormatter={(val) => `₹${val / 1000}k`} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(92,182,70,0.1)' }}
                  contentStyle={{ backgroundColor: 'var(--color-white)', borderRadius: '8px', border: '1px solid var(--color-leaf-green)' }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Profit']}
                />
                <Bar dataKey="profit" fill="var(--color-leaf-green)" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Unique Feature: Seasonal Crop Calendar */}
        <div className="glass-card" style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-leaf-dark)', display: 'flex', alignItems: 'center', gap: '8px' }}>
             <Calendar /> Seasonal Crop Calendar
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-main)', marginBottom: '1rem' }}>
            Month-wise planting guide for central region.
          </p>
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {plantingCalendar.map((item, index) => {
              const isCurrent = index === currentMonth;
              return (
                <div key={item.month} style={{ 
                  display: 'flex', alignItems: 'center', gap: '1rem', 
                  padding: '10px', borderRadius: '8px',
                  background: isCurrent ? 'var(--color-leaf-green)' : 'rgba(255,255,255,0.5)',
                  color: isCurrent ? 'var(--color-white)' : 'var(--color-text-main)',
                  boxShadow: isCurrent ? '0 4px 10px rgba(92,182,70,0.3)' : 'none',
                  border: '1px solid rgba(92,182,70,0.2)'
                }}>
                  <strong style={{ minWidth: '40px' }}>{item.month}</strong>
                  <div style={{ flex: 1, display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {item.crops.map((crop, i) => (
                      <span key={i} style={{ 
                        fontSize: '0.85rem', padding: '2px 8px', borderRadius: '12px', 
                        background: isCurrent ? 'rgba(255,255,255,0.2)' : 'rgba(92,182,70,0.1)'
                      }}>
                        {crop}
                      </span>
                    ))}
                  </div>
                  {isCurrent && <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Current</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ color: 'var(--color-leaf-dark)' }}>Recent Predictions</h2>
          <Link to="/history" className="btn-secondary" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            View Full History <ArrowRight size={16} />
          </Link>
        </div>
        <div className="table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Crop</th>
                <th>Est. Yield</th>
                <th>Est. Profit</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold' }}>Wheat</td>
                <td>3,200 kg</td>
                <td style={{ color: '#2F8A1B', fontWeight: 'bold' }}>₹73,600</td>
                <td>Oct 12, 2025</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold' }}>Cotton</td>
                <td>1,200 kg</td>
                <td style={{ color: '#2F8A1B', fontWeight: 'bold' }}>₹84,000</td>
                <td>Jun 05, 2025</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold' }}>Rice</td>
                <td>5,400 kg</td>
                <td style={{ color: '#2F8A1B', fontWeight: 'bold' }}>₹1,35,000</td>
                <td>Jul 10, 2025</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
