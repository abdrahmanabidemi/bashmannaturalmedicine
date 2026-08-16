import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { TestimonyLibrary } from './sections/TestimonyLibrary';
import { VideoModal } from './components/VideoModal';
import { Footer } from './components/Footer';
import { testimonyService } from './services/testimonyService';
import { businessConfig } from './config/businessConfig';

// Code-splitting AdminManager so private manager code is never downloaded on initial public page load
const AdminManager = lazy(() => 
  import('./components/AdminManager').then(module => ({ default: module.AdminManager }))
);

export function App() {
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  const [testimonies, setTestimonies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedTestimony, setSelectedTestimony] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const testResultWhatsappUrl = `https://wa.me/${businessConfig.whatsappRawNumber}?text=${encodeURIComponent("Hello Bashman Natural Medicine, I would like guidance on my health and a FREE interpretation of my test result(s).")}`;

  // Listen to hash changes (#manage)
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load published testimonies from testimonyService (Firestore) for public view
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

  // If URL hash is #manage, render Private Content Manager with Suspense lazy loading
  if (currentHash === '#manage' || currentHash === '#/manage') {
    return (
      <Suspense fallback={
        <div className="container text-center py-8">
          <div className="loading-spinner-box">
            <span className="loading-text">Loading...</span>
          </div>
        </div>
      }>
        <AdminManager onBackToPublic={handleBackToPublic} />
      </Suspense>
    );
  }

  return (
    <div className="app-root">
      {/* Navigation Header */}
      <Header />

      {/* Main Page Content */}
      <main id="main-content">
        <Hero />
        <About />

        {/* Standalone Watch Testimonies Button Section (Positioned directly after About) */}
        <div className="watch-testimonies-standalone-section">
          <div className="container text-center py-4">
            <a href="#library" className="btn btn-primary btn-lg watch-testimonies-btn">
              <span>Watch Testimonies</span>
              <span className="finger-pointing-icon" aria-hidden="true">👇</span>
            </a>
          </div>
        </div>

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
          <>
            <TestimonyLibrary 
              testimonies={testimonies} 
              onSelectTestimony={handleSelectTestimony} 
            />

            {/* Redesigned Mobile-First Final CTA Section */}
            <section className="final-cta-section">
              <div className="container">
                <div className="final-cta-block">
                  <h2 className="final-cta-headline">Need help with a health concern?</h2>
                  <p className="final-cta-subtext">
                    Talk to Bashman Natural Medicine for guidance on your health and natural care.
                  </p>
                  <div className="final-cta-btn-wrap">
                    <a
                      href={testResultWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-final-cta-primary"
                    >
                      <span>SEND YOUR TEST RESULT(S) FOR FREE INTERPRETATION</span>
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </>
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
