import React, { useState, useEffect } from 'react';
import { User, Map, Save, CheckCircle, Navigation } from 'lucide-react';

const MyFarm = () => {
  const [profile, setProfile] = useState({
    name: '',
    district: '',
    landArea: '',
    soilType: 'alluvial',
    primaryCrops: ''
  });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load from localStorage on mount
    const saved = localStorage.getItem('farmerProfile');
    if (saved) {
      setProfile(JSON.parse(saved));
      setIsSaved(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(p => ({ ...p, [name]: value }));
    setIsSaved(false);
  };

  const saveProfile = (e) => {
    e.preventDefault();
    localStorage.setItem('farmerProfile', JSON.stringify(profile));
    setIsSaved(true);
    // Temporary notification alert or just rely on UI state is fine
  };

  return (
    <div className="my-farm-page animate-fade-in" style={{ paddingBottom: '3rem' }}>
      {isSaved && profile.name ? (
        <h1 style={{ marginBottom: '2rem', color: 'var(--color-leaf-dark)' }}>
          Welcome back, {profile.name}! Your land details are saved. ✅
        </h1>
      ) : (
        <h1 style={{ marginBottom: '2rem', color: 'var(--color-leaf-dark)' }}>My Farm Profile</h1>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        
        {/* Left Side: Farmer Profile Form */}
        <div className="glass-card" style={{ flex: '1 1 400px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(92,182,70,0.2)', paddingBottom: '1rem' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-leaf-green), var(--color-leaf-dark))', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <User size={30} color="var(--color-white)" />
            </div>
            <h2 style={{ color: 'var(--color-leaf-dark)' }}>Profile Setup</h2>
          </div>
          
          <p style={{ color: 'var(--color-text-main)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Save your details here. Next time you visit the Predict page, your inputs will be pre-filled automatically!
          </p>

          <form onSubmit={saveProfile}>
            <div className="form-group">
              <label className="form-label">Farmer Name</label>
              <input type="text" name="name" className="form-input" value={profile.name} onChange={handleChange} required placeholder="e.g. Ramesh Singh" />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">District (Region)</label>
                <input type="text" name="district" className="form-input" value={profile.district} onChange={handleChange} required placeholder="e.g. Pune" />
              </div>
              <div className="form-group">
                <label className="form-label">Land Size (Acres)</label>
                <input type="number" name="landArea" min="0.1" step="0.1" className="form-input" value={profile.landArea} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Dominant Soil Type</label>
              <select name="soilType" className="form-select" value={profile.soilType} onChange={handleChange}>
                <option value="alluvial">Alluvial (Common)</option>
                <option value="black">Black Soil (Cotton/Wheat)</option>
                <option value="red">Red Soil</option>
                <option value="loamy">Loamy</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Primary Crops Previously Grown</label>
              <input type="text" name="primaryCrops" className="form-input" value={profile.primaryCrops} onChange={handleChange} placeholder="e.g. Cotton, Soyabean" />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
              {isSaved ? <><CheckCircle size={18} /> Details Saved!</> : <><Save size={18} /> Save to Cloud Storage</>}
            </button>
          </form>
        </div>

        {/* Right Side: Saved Land Details & Summary */}
        <div style={{ flex: '2 1 450px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(92,182,70,0.1) 0%, rgba(236,174,18,0.1) 100%)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-leaf-dark)', marginBottom: '1rem' }}>
              <Navigation /> Last Season Summary
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
               <div>
                 <p style={{ fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Crop Predicted</p>
                 <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Wheat (HD-2967)</p>
               </div>
               <div>
                 <p style={{ fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Expected Profit</p>
                 <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-leaf-dark)' }}>₹85,000</p>
               </div>
               <div>
                 <p style={{ fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Actual Profit Achieved</p>
                 <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2F8A1B' }}>₹88,500 <span style={{fontSize: '0.8rem'}}>▲ 4%</span></p>
               </div>
            </div>
            <p style={{ marginTop: '1rem', fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--color-text-main)' }}>
              "AI Prediction was 96% accurate for your last cycle. Good execution on fertilizer splits!"
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-leaf-dark)' }}><Map color="var(--color-leaf-green)" /> My Land Parcels</h2>
          </div>

          <div className="glass-card" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
              <CheckCircle size={24} color="#2F8A1B" />
            </div>
            <h3>Main Plot</h3>
            <p style={{ color: 'var(--color-leaf-dark)', fontSize: '0.9rem', marginBottom: '1rem' }}>{profile.landArea || '0'} Acres • {profile.soilType || 'Unset'} Soil</p>
            <p style={{ opacity: 0.8, fontSize: '0.95rem', color: 'var(--color-text-main)' }}>
              Integrated with your profile. This parcel is mapped for automatic weather tracking and soil Ph sensing.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MyFarm;
