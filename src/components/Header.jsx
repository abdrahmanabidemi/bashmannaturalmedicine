import React, { useState } from 'react';
import { businessConfig } from '../config/businessConfig';

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        {/* Official Brand Logo */}
        <a href="#" className="brand-logo-link" aria-label={businessConfig.businessName}>
          <img src="/logo.png" alt="Bashman Natural Medicine" className="brand-logo-img" />
        </a>

        {/* Minimal Navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#library" className="nav-link">Testimonies</a>
        </nav>

        {/* Mobile Menu Toggle */}
        <div className="header-actions">
          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle menu"
          >
            <span className={`hamburger-bar ${mobileMenuOpen ? 'open' : ''}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="mobile-nav-menu">
          <div className="container">
            <a 
              href="#library" 
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Testimonies
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
