import React, { useState, useEffect } from 'react';
import { Filter, Search, ChevronDown, ChevronUp, Download, PieChart, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import toast from 'react-hot-toast';

const History = () => {
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const q = query(collection(db, "predictions"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);
        
        const formatted = [];
        querySnapshot.forEach((doc) => {
          const docData = doc.data();
          formatted.push({
            id: doc.id,
            date: docData.timestamp ? docData.timestamp.toDate().toLocaleDateString() : 'Unknown Date',
            district: docData.district || 'Unknown',
            season: docData.season || 'Unknown',
            crop: docData.results && docData.results[0] ? docData.results[0].name : 'N/A',
            yield: docData.results && docData.results[0] ? docData.results[0].totalYield + ' kg' : 'N/A',
            profit: docData.results && docData.results[0] ? docData.results[0].totalProfit : 0,
            notes: docData.results && docData.results[0] ? docData.results[0].reasoning : ''
          });
        });
        
        setHistoryData(formatted);
      } catch (err) {
        console.error("Firestore Fetch Error: ", err);
        toast.error('Failed to load history from cloud');
      } finally {
        setLoading(false);
      }
    };
    
    fetchHistory();
  }, []);

  const toggleExpand = (id) => {
    if (expandedId === id) setExpandedId(null);
    else setExpandedId(id);
  };

  const filteredData = historyData.filter(item => 
    item.crop.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.season.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const chartData = [...filteredData].sort((a, b) => new Date(a.date) - new Date(b.date)).map(item => ({
    date: item.date,
    profit: Number(item.profit),
    name: item.crop
  }));

  const exportCSV = () => {
    const headers = ['Date,District,Season,Top Crop,Profit'];
    const rows = filteredData.map(row => `${row.date},${row.district},${row.season},${row.crop},${row.profit}`);
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "prediction_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="history-page animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ color: 'var(--color-leaf-dark)' }}>Cloud Prediction History</h1>
        <button onClick={exportCSV} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
           <PieChart color="var(--color-leaf-dark)" /> 
           <h2 style={{ color: 'var(--color-leaf-dark)' }}>Profit Improvement Tracking</h2>
        </div>
        <p style={{ color: 'var(--color-text-main)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          See your historical profit growth across past predictions sourced directly from Firestore.
        </p>
        <div style={{ height: '300px', width: '100%' }}>
          {loading ? (
             <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
               <Loader2 size={40} className="animate-spin" color="var(--color-leaf-green)"/>
             </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProfitHistory" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-leaf-green)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--color-leaf-green)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="var(--color-text-main)" tick={{fontSize: 12}} />
                <YAxis stroke="var(--color-text-main)" tickFormatter={(val) => `₹${val/1000}k`} />
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(92,182,70,0.15)" vertical={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'var(--color-white)', borderRadius: '8px', border: '1px solid var(--color-leaf-green)' }}
                  formatter={(value, name, props) => [`₹${value}`, `Profit (${props.payload && props.payload.name})`]}
                />
                <Area type="monotone" dataKey="profit" stroke="var(--color-leaf-green)" strokeWidth={3} fillOpacity={1} fill="url(#colorProfitHistory)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
      
      <div className="glass-card" style={{ marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 300px' }}>
          <Search size={20} color="var(--color-text-main)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
          <input 
            type="text" 
            className="form-input" 
            placeholder="Search by District, Crop, or Season..." 
            style={{ paddingLeft: '3rem', width: '100%', marginBottom: 0 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} /> Filters
        </button>
      </div>

      <div className="glass-card">
        <div className="table-wrapper">
          <table className="custom-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>District</th>
                <th>Season</th>
                <th>Top Crop</th>
                <th>Profit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}><Loader2 className="animate-spin" style={{margin:'0 auto'}}/></td></tr>}
              {!loading && filteredData.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No predictions found in Firestore.</td></tr>
              )}
              {filteredData.map((item) => (
                <React.Fragment key={item.id}>
                  <tr style={{ background: expandedId === item.id ? 'rgba(92,182,70,0.05)' : 'transparent' }}>
                    <td style={{ color: 'var(--color-text-main)' }}>{item.date}</td>
                    <td>{item.district}</td>
                    <td><span style={{ padding: '0.2rem 0.5rem', background: 'rgba(92,182,70,0.1)', borderRadius: '4px', fontSize: '0.85rem' }}>{item.season}</span></td>
                    <td style={{ fontWeight: 'bold', color: 'var(--color-leaf-dark)' }}>{item.crop}</td>
                    <td style={{ color: '#2F8A1B', fontWeight: 'bold' }}>₹{item.profit.toLocaleString()}</td>
                    <td>
                      <button onClick={() => toggleExpand(item.id)} style={{ background: 'none', border: 'none', color: 'var(--color-leaf-green)', cursor: 'pointer', padding: '0.5rem' }}>
                        {expandedId === item.id ? <ChevronUp /> : <ChevronDown />}
                      </button>
                    </td>
                  </tr>
                  
                  {expandedId === item.id && (
                    <tr style={{ background: 'rgba(92,182,70,0.08)' }}>
                      <td colSpan="6" style={{ padding: '1.5rem', borderBottom: '1px solid rgba(92, 182, 70, 0.2)' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3rem' }}>
                          <div>
                            <p style={{ color: 'var(--color-leaf-dark)', fontSize: '0.9rem', fontWeight: 'bold' }}>Est. Yield</p>
                            <p className="stat-value" style={{ fontSize: '1.3rem' }}>{item.yield}</p>
                          </div>
                          <div style={{ flex: '1 1 100%' }}>
                            <p style={{ color: 'var(--color-golden-yellow)', fontSize: '0.9rem', fontWeight: 'bold' }}>AI Recommendation Notes</p>
                            <p style={{ marginTop: '0.5rem', fontStyle: 'italic', opacity: 0.9 }}>"{item.notes || 'Ideal conditions met.'}"</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default History;
