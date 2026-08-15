import React, { useState, useMemo } from 'react';
import { businessConfig } from '../config/businessConfig';
import { TestimonyCard } from '../components/TestimonyCard';
import { IconSearch, IconX, IconFilter, IconRefresh } from '../components/Icons';

export const TestimonyLibrary = ({ testimonies, onSelectTestimony }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = businessConfig.categories;

  // Filter testimonies dynamically based on published state, category, and search text
  const filteredTestimonies = useMemo(() => {
    return testimonies.filter((item) => {
      if (!item.published) return false;

      // Category matching
      const matchesCategory =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();

      // Search matching across title, category, shortDescription, description
      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        query === '' ||
        (item.title && item.title.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query)) ||
        (item.shortDescription && item.shortDescription.toLowerCase().includes(query)) ||
        (item.description && item.description.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [testimonies, selectedCategory, searchTerm]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
  };

  return (
    <section id="library" className="library-section">
      <div className="container">
        {/* Clean Controls Wrapper (Search & Categories) */}
        <div className="controls-wrapper">
          {/* Search Input */}
          <div className="search-box">
            <IconSearch className="search-icon" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, condition, or keyword..."
              className="search-input"
              aria-label="Search testimony library"
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search text"
              >
                <IconX className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="category-pills" role="tablist" aria-label="Testimony categories">
            {categories.map((cat) => {
              const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`category-pill ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Counter & Active Filter Bar */}
        <div className="results-meta-bar">
          <span className="results-count">
            Showing <strong>{filteredTestimonies.length}</strong> {filteredTestimonies.length === 1 ? 'testimony' : 'testimonies'}
            {selectedCategory !== 'All' ? ` in "${selectedCategory}"` : ''}
            {searchTerm ? ` matching "${searchTerm}"` : ''}
          </span>

          {(selectedCategory !== 'All' || searchTerm) && (
            <button
              type="button"
              className="reset-link-btn"
              onClick={handleResetFilters}
            >
              <IconRefresh className="icon-tiny mr-1" />
              Reset filters
            </button>
          )}
        </div>

        {/* Testimony Grid */}
        {filteredTestimonies.length > 0 ? (
          <div className="library-grid">
            {filteredTestimonies.map((testimony) => (
              <TestimonyCard
                key={testimony.id}
                testimony={testimony}
                onSelect={onSelectTestimony}
              />
            ))}
          </div>
        ) : (
          /* Empty Search / Filter State */
          <div className="empty-state-box">
            <div className="empty-icon-wrap">
              <IconFilter className="w-8 h-8 text-muted" />
            </div>
            <h3 className="empty-title">No testimonies match your criteria</h3>
            <p className="empty-desc">
              We couldn't find any testimonies matching "{searchTerm || selectedCategory}". Try searching another condition or category.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleResetFilters}
            >
              <span>View All Testimonies</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
