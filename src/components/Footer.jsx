import React from 'react';
import { businessConfig } from '../config/businessConfig';

export const Footer = () => {
  const currentYear = new Date().getFullYear();
  const whatsappUrl = `https://wa.me/${businessConfig.whatsappRawNumber}?text=${encodeURIComponent(businessConfig.whatsappDefaultMessage)}`;

  return (
    <footer className="site-footer-minimal">
      <div className="container footer-minimal-inner">
        <a 
          href={whatsappUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="btn btn-speak-now"
        >
          <span>SPEAK TO US NOW</span>
        </a>

        <div className="footer-meta-line">
          <span>© {currentYear} {businessConfig.businessName}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
