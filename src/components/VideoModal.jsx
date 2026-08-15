import React, { useState, useEffect } from 'react';
import { IconX, IconWhatsApp, IconPlay, IconImage } from './Icons';
import { businessConfig } from '../config/businessConfig';

export const VideoModal = ({ isOpen, testimony, onClose }) => {
  const [activeTab, setActiveTab] = useState('video'); // 'video' or 'image'

  // Reset tab when modal opens or testimony changes
  useEffect(() => {
    if (testimony) {
      if (testimony.mediaType === 'image') {
        setActiveTab('image');
      } else {
        setActiveTab('video');
      }
    }
  }, [testimony]);

  // Handle ESC key press to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden'; // Lock background scroll
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = ''; // Unlock background scroll
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // CRITICAL REQUIREMENT: If modal is not open or testimony is null, render NOTHING.
  if (!isOpen || !testimony) return null;

  const { 
    title, 
    category, 
    description, 
    shortDescription, 
    displayName, 
    date, 
    youtubeId, 
    imageUrl,
    caption,
    altText,
    mediaType = "video"
  } = testimony;

  const contentText = shortDescription || description || "Customer feedback details.";

  const hasName = Boolean(displayName && displayName.trim() !== "");
  const hasDate = Boolean(date && date.trim() !== "");
  const hasAnyMeta = hasName || hasDate;

  const whatsappUrl = `https://wa.me/${businessConfig.whatsappRawNumber}?text=${encodeURIComponent(
    `Hello ${businessConfig.businessName}, I viewed the testimony "${title}" and would like to inquire about relevant natural products.`
  )}`;

  return (
    <div 
      className="modal-overlay" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className="modal-container" 
        onClick={(e) => e.stopPropagation()} // Prevent click inside modal from closing
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-header-left">
            <span className="modal-category">{category || 'Testimony'}</span>
            
            {/* Multi-Media Tabs (Rendered if mediaType === "both") */}
            {mediaType === "both" && (
              <div className="modal-media-tabs">
                <button
                  type="button"
                  className={`modal-tab ${activeTab === 'video' ? 'active' : ''}`}
                  onClick={() => setActiveTab('video')}
                >
                  <IconPlay className="icon-tiny mr-1" />
                  <span>Video</span>
                </button>
                <button
                  type="button"
                  className={`modal-tab ${activeTab === 'image' ? 'active' : ''}`}
                  onClick={() => setActiveTab('image')}
                >
                  <IconImage className="icon-tiny mr-1" />
                  <span>Screenshot</span>
                </button>
              </div>
            )}
          </div>

          <button 
            type="button" 
            className="modal-close-btn" 
            onClick={onClose}
            aria-label="Close modal"
          >
            <IconX className="w-6 h-6" />
          </button>
        </div>

        {/* Media Player / Viewer Container */}
        <div className="modal-media-viewport">
          {/* VIDEO VIEW */}
          {(mediaType === "video" || (mediaType === "both" && activeTab === "video")) && (
            youtubeId ? (
              <iframe
                className="modal-iframe"
                src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                title={title || "Testimony Video"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="video-placeholder-fallback">
                <p className="fallback-text">Video preview unavailable for this testimony.</p>
              </div>
            )
          )}

          {/* SCREENSHOT / IMAGE VIEW */}
          {(mediaType === "image" || (mediaType === "both" && activeTab === "image")) && (
            imageUrl ? (
              <div className="modal-image-container">
                <img 
                  src={imageUrl} 
                  alt={altText || `Screenshot feedback: ${title}`}
                  className="modal-responsive-img" 
                  loading="lazy"
                />
                {caption && <p className="modal-image-caption">{caption}</p>}
              </div>
            ) : (
              <div className="video-placeholder-fallback">
                <p className="fallback-text">Screenshot image unavailable for this testimony.</p>
              </div>
            )
          )}
        </div>

        {/* Modal Content Details */}
        <div className="modal-body">
          <h2 id="modal-title" className="modal-title">{title}</h2>
          
          {/* Optional Metadata Row - Completely hidden if no metadata */}
          {hasAnyMeta && (
            <div className="modal-meta-row">
              {hasName && <span className="modal-author">{displayName}</span>}
              {hasName && hasDate && <span className="modal-meta-sep">•</span>}
              {hasDate && <span className="modal-date">{date}</span>}
            </div>
          )}

          <p className="modal-description">{contentText}</p>

          {/* Direct Action inside Modal */}
          <div className="modal-footer-action">
            <p className="modal-action-note">
              Interested in natural health solutions for your routine?
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp w-full sm:w-auto"
            >
              <IconWhatsApp className="icon-sm" />
              <span>Inquire via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
