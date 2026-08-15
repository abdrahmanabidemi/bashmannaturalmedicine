import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { TestimonyLibrary } from './sections/TestimonyLibrary';
import { VideoModal } from './components/VideoModal';
import { Footer } from './components/Footer';
import { AdminManager } from './components/AdminManager';
import { testimonyService } from './services/testimonyService';

export function App() {
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  const [testimonies, setTestimonies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedTestimony, setSelectedTestimony] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Listen to hash changes (#manage)
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load published testimonies from testimonyService (Firestore / fallback) whenever view changes
  useEffect(() => {
    let isMounted = true;

    async function loadTestimonies() {
      try {
        setLoading(true);
        const data = await testimonyService.getPublishedTestimonies();
        if (isMounted) {
          setTestimonies(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error loading testimonies:", err);
          setError("Unable to load testimony records at this moment.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (currentHash !== '#manage' && currentHash !== '#/manage') {
      loadTestimonies();
    }

    return () => {
      isMounted = false;
    };
  }, [currentHash]);

  const handleSelectTestimony = (testimony) => {
    setSelectedTestimony(testimony);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTestimony(null);
  };

  const handleBackToPublic = () => {
    window.location.hash = '';
    setCurrentHash('');
    testimonyService.getPublishedTestimonies().then(data => setTestimonies(data));
  };

  // If URL hash is #manage, render Private Content Manager
  if (currentHash === '#manage' || currentHash === '#/manage') {
    return <AdminManager onBackToPublic={handleBackToPublic} />;
  }

  return (
    <div className="app-root">
      {/* Navigation Header */}
      <Header />

      {/* Main Page Content */}
      <main id="main-content">
        <Hero />
        <About />

        {/* Loading Indicator */}
        {loading && (
          <div className="container text-center py-8">
            <div className="loading-spinner-box">
              <span className="loading-text">Loading testimony library...</span>
            </div>
          </div>
        )}

        {/* Error Message if fetch fails */}
        {error && (
          <div className="container text-center py-6">
            <p className="error-text-box">{error}</p>
          </div>
        )}

        {/* Main Testimony Library Section */}
        {!loading && (
          <TestimonyLibrary 
            testimonies={testimonies} 
            onSelectTestimony={handleSelectTestimony} 
          />
        )}
      </main>

      {/* Minimal Footer */}
      <Footer />

      {/* Video Lightbox Modal — Mounts YouTube iframe dynamically only when opened */}
      <VideoModal
        isOpen={isModalOpen}
        testimony={selectedTestimony}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;
