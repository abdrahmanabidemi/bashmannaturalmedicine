import React from 'react';
import { businessConfig } from '../config/businessConfig';
import { IconWhatsApp } from '../components/Icons';

export const About = () => {
  const whatsappUrl = `https://wa.me/${businessConfig.whatsappRawNumber}?text=${encodeURIComponent("Hello Bashman Natural Medicine, I would like a FREE interpretation of my test result(s).")}`;

  return (
    <section id="about" className="about-section-compact">
      <div className="container">
        <div className="about-compact-box">
          <p className="about-compact-text">
            Bashman Natural Medicine is a natural healthcare centre providing natural medicine care and health guidance for people dealing with different health challenges. For us, every person's health journey is different. These testimonies give people an opportunity to hear directly from those who have experienced our care.
          </p>

          {/* FREE Test Result WhatsApp Action */}
          <div className="test-result-cta-wrap">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp-outline test-result-btn"
            >
              <IconWhatsApp className="icon-sm" />
              <span>Send your test result(s) for FREE interpretation</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
