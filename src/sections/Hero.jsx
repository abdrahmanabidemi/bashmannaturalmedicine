import React from 'react';
import { businessConfig } from '../config/businessConfig';

export const Hero = () => {
  return (
    <section className="hero-section">
      <div className="container hero-container-clean">
        <div className="hero-content-centered">
          <h1 className="hero-headline">
            {businessConfig.businessName}
          </h1>
          <span className="hero-hub-tagline">TESTIMONY HUB</span>
        </div>
      </div>
    </section>
  );
};
