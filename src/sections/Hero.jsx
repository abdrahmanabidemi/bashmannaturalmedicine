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

          <p className="hero-subtext">
            Hear directly from our patients who have shared their experiences with Bashman Natural Medicine.
          </p>

          {/* Primary Action CTA */}
          <div className="hero-actions">
            <a href="#library" className="btn btn-primary btn-lg watch-testimonies-btn">
              <span>Watch Testimonies</span>
              <span className="finger-pointing-icon" aria-hidden="true">👇</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
