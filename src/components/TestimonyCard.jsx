import React from 'react';
import { IconPlay, IconImage, IconZoomIn } from './Icons';

export const TestimonyCard = ({ testimony, onSelect, featured = false }) => {
  if (!testimony) return null;

  const {
    title = "Customer Feedback",
    category = "General Wellness",
    description,
    shortDescription,
    thumbnail,
    imageUrl,
    youtubeId,
    contentType = youtubeId ? 'video' : 'image',
    mediaType = contentType,
    displayName,
    date,
  } = testimony;

  // Use shortDescription with fallback to description
  const contentText = shortDescription || description || "Customer feedback details.";

  /**
   * Thumbnail Resolution Priority:
   * 1. Custom thumbnail URL from testimony record.
   * 2. Screenshot imageUrl if available.
   * 3. YouTube thumbnail URL constructed via string concatenation (zero iframe loading!).
   * 4. Fallback to SVG/CSS placeholder state.
   */
  let displayThumbnail = "";
  if (thumbnail && thumbnail.trim() !== "") {
    displayThumbnail = thumbnail;
  } else if (imageUrl && imageUrl.trim() !== "") {
    displayThumbnail = imageUrl;
  } else if (youtubeId && youtubeId.trim() !== "") {
    displayThumbnail = `https://img.youtube.com/vi/${youtubeId.trim()}/hqdefault.jpg`;
  }

  const hasThumbnail = Boolean(displayThumbnail && displayThumbnail.trim() !== "");

  // Optional Metadata Validation — STRICT: No fake labels if omitted!
  const hasName = Boolean(displayName && displayName.trim() !== "");
  const hasDate = Boolean(date && date.trim() !== "");
  const hasAnyMeta = hasName || hasDate;

  // Action Button Text based on contentType
  const isImageTestimony = contentType === 'image';
  let ctaLabel = isImageTestimony ? "View Testimony" : "Watch Testimony";
  if (mediaType === "both") ctaLabel = "View Video & Image";

  return (
    <article 
      className={`testimony-card ${featured ? 'card-featured' : ''}`}
      onClick={() => onSelect(testimony)}
    >
      {/* Thumbnail Container */}
      <div className="card-media">
        {hasThumbnail ? (
          <img 
            src={displayThumbnail} 
            alt={`Thumbnail for ${title}`}
            className="card-img" 
            loading="lazy" 
          />
        ) : (
          <div className="card-img-placeholder">
            <span className="placeholder-brand">BNS</span>
            <span className="placeholder-cat">{category}</span>
          </div>
        )}

        {/* Media Overlay Badge & Action Icon */}
        <button 
          type="button" 
          className="play-overlay-btn"
          aria-label={`${ctaLabel}: ${title}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(testimony);
          }}
        >
          <div className="play-circle">
            {isImageTestimony ? (
              <IconZoomIn className="icon-play-svg" />
            ) : (
              <IconPlay className="icon-play-svg" />
            )}
          </div>
        </button>

        {/* Category & Media Type Pill Badges */}
        <div className="card-badge-row">
          <span className="card-category-badge">{category}</span>
          {isImageTestimony && (
            <span className="card-media-type-badge image-type">Screenshot</span>
          )}
          {mediaType === "both" && (
            <span className="card-media-type-badge both-type">Video & Image</span>
          )}
        </div>
      </div>

      {/* Card Content Area */}
      <div className="card-content">
        <h3 className="card-title">{title}</h3>
        <p className="card-description">{contentText}</p>
        
        {/* Card Footer Meta — Rendered strictly if metadata exists */}
        <div className="card-meta">
          {hasAnyMeta ? (
            <div className="author-info">
              {hasName && <span className="author-name">{displayName}</span>}
              {hasName && hasDate && <span className="meta-separator">•</span>}
              {hasDate && <span className="author-date">{date}</span>}
            </div>
          ) : (
            <div className="author-info-empty" /> /* Clean empty spacer when meta is omitted */
          )}
          
          <button 
            type="button" 
            className="card-watch-link"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(testimony);
            }}
          >
            <span>{ctaLabel}</span>
            {isImageTestimony ? (
              <IconImage className="icon-play-tiny" />
            ) : (
              <IconPlay className="icon-play-tiny" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
