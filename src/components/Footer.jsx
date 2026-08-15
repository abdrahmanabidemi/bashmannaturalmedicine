import React from 'react';
import { businessConfig } from '../config/businessConfig';
import { IconWhatsApp } from './Icons';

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
          className="btn btn-whatsapp-outline btn-sm"
        >
          <IconWhatsApp className="icon-sm" />
          <span>Connect on WhatsApp</span>
        </a>

        <div className="footer-meta-line">
          <span>© {currentYear} {businessConfig.businessName}</span>
          <span className="dot-sep">•</span>
          <a href="#manage" className="footer-admin-link">Content Manager</a>
        </div>
      </div>
    </footer>
  );
};
