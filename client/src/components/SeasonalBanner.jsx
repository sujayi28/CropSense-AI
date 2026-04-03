import React from 'react';
import { Leaf, Sun, CloudRain } from 'lucide-react';

const SeasonalBanner = () => {
  // Mock logic to determine current season (Kharif/Rabi/Zaid)
  const currentMonth = new Date().getMonth(); 
  let season = '';
  let description = '';
  let Icon = Sun;

  if (currentMonth >= 5 && currentMonth <= 9) {
    season = "Kharif Season";
    description = "Monsoon crops like Rice, Maize, and Cotton are ideal right now.";
    Icon = CloudRain;
  } else if (currentMonth >= 10 || currentMonth <= 2) {
    season = "Rabi Season";
    description = "Winter crops like Wheat, Barley, and Mustard are currently in cycle.";
    Icon = Leaf;
  } else {
    season = "Zaid Season";
    description = "Summer crops like Watermelon, Cucumber, and Fodder crops are best.";
    Icon = Sun;
  }

  return (
    <div className="seasonal-banner">
      <div className="seasonal-info">
        <h2 className="season-title">{season}</h2>
        <p className="season-desc">{description}</p>
      </div>
      <div className="seasonal-icon-wrapper" style={{ opacity: 0.8 }}>
        <Icon size={80} color="var(--color-golden-yellow)" />
      </div>
    </div>
  );
};

export default SeasonalBanner;
