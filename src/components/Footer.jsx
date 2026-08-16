import React from 'react';
import { businessConfig } from '../config/businessConfig';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer-minimal">
      <div className="container footer-minimal-inner">
        <div className="footer-meta-line">
          <span>© {currentYear} {businessConfig.businessName}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
