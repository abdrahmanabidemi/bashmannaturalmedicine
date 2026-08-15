import React from 'react';
import { businessConfig } from '../config/businessConfig';
import { IconWhatsApp, IconArrowRight } from './Icons';

export const WhatsAppCTA = ({ 
  variant = "banner", // "banner", "card", or "floating"
  customText = null,
  className = "" 
}) => {
  const whatsappUrl = `https://wa.me/${businessConfig.whatsappRawNumber}?text=${encodeURIComponent(businessConfig.whatsappDefaultMessage)}`;

  if (variant === "floating") {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`floating-whatsapp-btn ${className}`}
        aria-label={`Chat with ${businessConfig.businessName} on WhatsApp`}
        title={`Chat with ${businessConfig.businessName}`}
      >
        <IconWhatsApp className="w-6 h-6" />
      </a>
    );
  }

  if (variant === "card") {
    return (
      <div className={`whatsapp-card-box ${className}`}>
        <div className="whatsapp-card-icon">
          <IconWhatsApp className="w-8 h-8" />
        </div>
        <div className="whatsapp-card-content">
          <h4 className="whatsapp-card-title">Have Questions for {businessConfig.businessName}?</h4>
          <p className="whatsapp-card-desc">
            Speak directly with our team on WhatsApp for product inquiries and guidance.
          </p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp"
        >
          <span>Chat on WhatsApp</span>
          <IconArrowRight className="icon-sm" />
        </a>
      </div>
    );
  }

  // Default Banner Variant
  return (
    <div className={`whatsapp-banner ${className}`}>
      <div className="container whatsapp-banner-inner">
        <div className="whatsapp-banner-text">
          <div className="whatsapp-tag">
            <IconWhatsApp className="icon-sm" />
            <span>Direct WhatsApp Support</span>
          </div>
          <h3 className="whatsapp-heading">
            {customText || `Ready to inquire about ${businessConfig.businessName} products?`}
          </h3>
          <p className="whatsapp-subtext">
            Our wellness team is available to assist you with inquiries, guidance, and order placement.
          </p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp-lg"
        >
          <IconWhatsApp className="icon-md" />
          <span>Connect via WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
