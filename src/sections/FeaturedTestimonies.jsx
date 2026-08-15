import React from 'react';
import { TestimonyCard } from '../components/TestimonyCard';

export const FeaturedTestimonies = ({ testimonies, onSelectTestimony }) => {
  const featuredList = testimonies.filter(t => t.featured && t.published);

  if (featuredList.length === 0) return null;

  return (
    <section id="featured" className="featured-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">Handpicked Highlights</span>
            <h2 className="section-title">Featured Customer Stories</h2>
            <p className="section-subtitle">
              Selected video experiences highlighting consultation, natural product use, and customer service.
            </p>
          </div>
        </div>

        {/* Featured Grid */}
        <div className="featured-grid">
          {featuredList.map((testimony) => (
            <TestimonyCard
              key={testimony.id}
              testimony={testimony}
              onSelect={onSelectTestimony}
              featured={true}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
