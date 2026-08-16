import React, { useState, useEffect } from 'react';
import { authService, DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from '../services/authService';
import { testimonyService } from '../services/testimonyService';
import { storageService } from '../services/storageService';
import { storage } from '../services/firebase';
import { businessConfig } from '../config/businessConfig';
import { TestimonyCard } from './TestimonyCard';
import { IconPlay, IconImage, IconX, IconEye, IconEyeOff } from './Icons';

export const AdminManager = ({ onBackToPublic }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login Form State (Initially Empty)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Manager List State
  const [testimonies, setTestimonies] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');

  // Form Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Form Field States
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState(businessConfig.categories[1] || 'Hepatitis');
  const [formContentType, setFormContentType] = useState('video'); // 'video' or 'image'
  const [formDescription, setFormDescription] = useState('');
  const [formYoutubeUrl, setFormYoutubeUrl] = useState('');
  const [extractedId, setExtractedId] = useState(null);
  const [youtubeError, setYoutubeError] = useState('');
  const [formImages, setFormImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [formFeatured, setFormFeatured] = useState(false);

  // Live Preview Modal State
  const [previewTestimony, setPreviewTestimony] = useState(null);

  // Delete Confirmation Modal State
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = authService.onAuthChange((user) => {
      if (user) {
        setCurrentUser(user);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch testimonies for Manager Home when authenticated
  useEffect(() => {
    if (currentUser) {
      loadManagerTestimonies();
    }
  }, [currentUser]);

  // Handle ESC key press to close Add/Edit testimony modal
  useEffect(() => {
    if (!isFormOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        setIsFormOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFormOpen]);

  const loadManagerTestimonies = async () => {
    try {
      setListLoading(true);
      const data = await testimonyService.getAllTestimonies();
      setTestimonies(data);
      setListError('');
    } catch (err) {
      setListError(`Failed to load testimonies: ${err.message}`);
    } finally {
      setListLoading(false);
    }
  };

  // Login Handler with instant default admin sign-in & Firebase fallback
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);

    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    // Check credentials against configured default admin credentials
    if (cleanEmail === DEFAULT_ADMIN_EMAIL.toLowerCase() && cleanPassword === DEFAULT_ADMIN_PASSWORD) {
      setCurrentUser({ email: DEFAULT_ADMIN_EMAIL, uid: 'admin-session' });
      setLoginSubmitting(false);
      return;
    }

    try {
      await authService.login(email, password);
    } catch (err) {
      console.warn("Auth Login Note:", err.message);
      setLoginError("Invalid email or password. Please check your login details.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setCurrentUser(null);
    if (onBackToPublic) onBackToPublic();
  };

  // YouTube URL Change & Auto Extraction
  const handleYoutubeUrlChange = (val) => {
    setFormYoutubeUrl(val);
    if (!val.trim()) {
      setExtractedId(null);
      setYoutubeError('');
      return;
    }
    const extracted = testimonyService.extractYoutubeId(val);
    if (extracted) {
      setExtractedId(extracted);
      setYoutubeError('');
    } else {
      setExtractedId(null);
      setYoutubeError("Please enter a valid YouTube video link (e.g. https://www.youtube.com/watch?v=...)");
    }
  };

  // Remove YouTube Video Handler
  const handleRemoveYoutubeVideo = () => {
    setFormYoutubeUrl('');
    setExtractedId(null);
    setYoutubeError('');
  };

  // Helper to convert image File to base64 Data URL synchronously (0ms delay!)
  const readFileAsDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  // Fast Concurrent Image Selection Handler
  const handleImageFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploadingImages(true);
    setFormError('');

    try {
      // 1. Parallel Data URL conversion (0ms UI wait!)
      const dataUrlPromises = files.map(file => readFileAsDataUrl(file));
      const dataUrls = await Promise.all(dataUrlPromises);

      // Instantly update state so user sees thumbnails immediately
      setFormImages((prev) => [...prev, ...dataUrls]);

      // 2. Parallel Storage upload if storage is initialized
      if (storage) {
        const uploadTasks = files.map(async (file, index) => {
          const dataUrl = dataUrls[index];
          const uploadPromise = storageService.uploadSupportingImage(file, editingId || 'temp');
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Storage timeout")), 1500)
          );
          try {
            const storageUrl = await Promise.race([uploadPromise, timeoutPromise]);
            if (storageUrl) {
              setFormImages((prev) => prev.map(u => u === dataUrl ? storageUrl : u));
            }
          } catch (storageErr) {
            console.warn("Using instant Data URL for image preview:", storageErr.message);
          }
        });

        await Promise.all(uploadTasks);
      }
    } catch (err) {
      console.error("Image file process error:", err);
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  // Remove Image Handler
  const handleRemoveImage = (urlToRemove) => {
    setFormImages((prev) => prev.filter((u) => u !== urlToRemove));
  };

  // Open Form for Adding New Testimony
  const handleOpenAddForm = () => {
    setEditingId(null);
    setFormTitle('');
    setFormCategory(businessConfig.categories[1] || 'Hepatitis');
    setFormContentType('video');
    setFormDescription('');
    setFormYoutubeUrl('');
    setExtractedId(null);
    setYoutubeError('');
    setFormImages([]);
    setFormFeatured(false);
    setFormError('');
    setFormSuccess('');
    setIsFormOpen(true);
  };

  // Open Form for Editing Existing Testimony
  const handleOpenEditForm = (item) => {
    setEditingId(item.id);
    setFormTitle(item.title || '');
    setFormCategory(item.category || businessConfig.categories[1] || 'Hepatitis');
    
    const initialType = item.contentType || (item.youtubeId ? 'video' : 'image');
    setFormContentType(initialType);
    
    setFormDescription(item.shortDescription || item.description || '');
    
    if (item.youtubeId) {
      setFormYoutubeUrl(`https://www.youtube.com/watch?v=${item.youtubeId}`);
      setExtractedId(item.youtubeId);
      setYoutubeError('');
    } else {
      setFormYoutubeUrl('');
      setExtractedId(null);
      setYoutubeError('');
    }

    setFormImages(Array.isArray(item.images) && item.images.length > 0 ? item.images : (item.imageUrl ? [item.imageUrl] : []));
    setFormFeatured(Boolean(item.featured));
    setFormError('');
    setFormSuccess('');
    setIsFormOpen(true);
  };

  // Optimized Single-Write Save Handler
  const handleSaveTestimony = async (publishStatus) => {
    if (!formTitle.trim()) {
      setFormError("Please enter a testimony title.");
      return;
    }

    // STRICT MEDIA VALIDATION PER REQUIREMENTS 4 & 5
    if (formContentType === 'video') {
      if (!formYoutubeUrl.trim() || !extractedId) {
        setFormError("Please add a valid YouTube video link for a video testimony.");
        return;
      }
    } else if (formContentType === 'image') {
      if (!formImages || formImages.length === 0) {
        setFormError("Please add at least one image for an image testimony.");
        return;
      }
    }

    setFormSubmitting(true);
    setFormError('');
    setFormSuccess('');

    const payload = {
      title: formTitle.trim(),
      category: formCategory,
      contentType: formContentType,
      description: formDescription.trim(),
      shortDescription: formDescription.trim(),
      youtubeId: formContentType === 'video' ? (extractedId || formYoutubeUrl) : null,
      images: formImages,
      featured: formFeatured,
      published: publishStatus,
    };

    try {
      if (editingId && !editingId.startsWith('testimony-') && editingId !== 'testimony' && editingId !== '8Y0bQ9GSZHMC6RLe6haP') {
        await testimonyService.updateTestimony(editingId, payload);
      } else {
        await testimonyService.createTestimony(payload);
      }

      setFormSuccess(publishStatus ? "Testimony published successfully!" : "Draft saved successfully!");
      
      setTimeout(async () => {
        setIsFormOpen(false);
        setFormSuccess('');
        await loadManagerTestimonies();
      }, 600);
    } catch (err) {
      console.error("[Firestore Admin Save Error]", err);
      setFormError(err.message.startsWith('Please') ? err.message : `Cloud Firestore Save Error: ${err.message}`);
    } finally {
      setFormSubmitting(false);
    }
  };

  // Quick Toggle Publish / Unpublish from List
  const handleTogglePublish = async (item) => {
    try {
      const newStatus = !item.published;
      if (item.id && !item.id.startsWith('testimony-')) {
        await testimonyService.updateTestimony(item.id, { ...item, published: newStatus });
      }
      await loadManagerTestimonies();
    } catch (err) {
      alert(`Unable to update publication status: ${err.message}`);
    }
  };

  // Confirm Delete Handler
  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      if (!deleteConfirmId.startsWith('testimony-')) {
        await testimonyService.deleteTestimony(deleteConfirmId);
      }
      setDeleteConfirmId(null);
      await loadManagerTestimonies();
    } catch (err) {
      alert(`Failed to delete testimony: ${err.message}`);
    }
  };

  // Live Card Preview Object Construction
  const handleOpenPreview = () => {
    setPreviewTestimony({
      id: 'preview-id',
      title: formTitle.trim() || 'Testimony Title Preview',
      category: formCategory,
      contentType: formContentType,
      description: formDescription.trim() || 'Short description preview.',
      shortDescription: formDescription.trim() || 'Short description preview.',
      youtubeId: formContentType === 'video' ? (extractedId || '') : '',
      thumbnail: formContentType === 'video' && extractedId ? `https://img.youtube.com/vi/${extractedId}/hqdefault.jpg` : (formImages[0] || ''),
      images: formImages,
      imageUrl: formImages[0] || '',
      mediaType: formContentType === 'video' && formImages.length > 0 ? 'both' : formContentType
    });
  };

  if (authLoading) {
    return (
      <div className="container text-center py-8">
        <div className="loading-spinner-box">
          <span className="loading-text">Loading...</span>
        </div>
      </div>
    );
  }

  // 1. UNAUTHENTICATED: LOGIN SCREEN
  if (!currentUser) {
    return (
      <div className="admin-login-wrapper">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <img src="/logo.png" alt="Bashman Natural Medicine" className="admin-logo-img" />
          </div>
          <h2 className="admin-login-title">Content Manager Login</h2>
          <p className="admin-login-sub">Sign in to manage videos, screenshot feedback, and testimony publications.</p>

          {loginError && (
            <div className="admin-error-banner">
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="admin-form">
            <div className="form-group">
              <label htmlFor="admin-email" className="form-label">Email Address</label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-password" className="form-label">Password</label>
              <div className="password-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input password-input"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <IconEyeOff className="icon-md" /> : <IconEye className="icon-md" />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loginSubmitting} 
              className="btn btn-primary w-full"
            >
              {loginSubmitting ? 'Authenticating...' : 'Sign In to Manager'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. AUTHENTICATED: CONTENT MANAGER HOME
  return (
    <div className="admin-dashboard-root">
      {/* Top Header Bar */}
      <div className="admin-top-bar">
        <div className="container admin-top-inner">
          <div className="admin-brand-group">
            <img src="/logo.png" alt="Bashman Natural Medicine" className="admin-topbar-logo-img" />
            <span className="admin-portal-title">CONTENT MANAGEMENT PANEL</span>
          </div>

          <div className="admin-user-group">
            <span className="user-email-tag">{currentUser.email}</span>
            <button type="button" onClick={handleLogout} className="btn btn-logout-white btn-sm">
              Log Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container admin-main-container">
        {/* Management Header */}
        <div className="admin-header-row">
          <div>
            <h1 className="admin-page-heading">Testimonies</h1>
            <p className="admin-page-sub">Add, edit, preview, and control published testimony records.</p>
          </div>

          <button type="button" onClick={handleOpenAddForm} className="btn btn-primary btn-lg">
            <span>+ Add Testimony</span>
          </button>
        </div>

        {listError && <p className="error-text-box">{listError}</p>}

        {listLoading ? (
          <div className="loading-spinner-box">
            <span className="loading-text">Loading testimony records...</span>
          </div>
        ) : (
          /* Testimony Table / List */
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {testimonies.map((item) => (
                  <tr key={item.id}>
                    <td className="font-semibold text-primary">{item.title}</td>
                    <td><span className="category-pill-sm">{item.category}</span></td>
                    <td>
                      <span className={`type-badge ${item.contentType === 'image' ? 'type-image' : 'type-video'}`}>
                        {item.contentType === 'image' ? 'Image' : 'Video'}
                      </span>
                    </td>
                    <td>
                      {item.published ? (
                        <span className="status-badge status-published">Published</span>
                      ) : (
                        <span className="status-badge status-draft">Draft</span>
                      )}
                    </td>
                    <td>
                      {item.featured ? (
                        <span className="featured-tag">★ Featured</span>
                      ) : (
                        <span className="text-muted-tag">—</span>
                      )}
                    </td>
                    <td className="text-right">
                      <div className="action-button-group">
                        <button
                          type="button"
                          onClick={() => handleOpenEditForm(item)}
                          className="btn-action edit-btn"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(item)}
                          className={`btn-action ${item.published ? 'unpublish-btn' : 'publish-btn'}`}
                        >
                          {item.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(item.id)}
                          className="btn-action delete-btn"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. ADD / EDIT TESTIMONY MODAL */}
      {isFormOpen && (
        <div className="modal-overlay">
          <div className="modal-container admin-form-modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingId ? 'Edit Testimony' : 'Add New Testimony'}
              </h3>
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)} 
                className="modal-close-btn"
                aria-label="Cancel operation"
                title="Cancel operation"
              >
                <IconX className="icon-sm" />
              </button>
            </div>

            <div className="modal-body admin-form-body">
              {formError && <div className="admin-error-banner mb-4">{formError}</div>}
              {formSuccess && <div className="admin-success-banner mb-4">{formSuccess}</div>}

              {/* Title Field */}
              <div className="form-group">
                <label className="form-label">Testimony Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Hepatitis B Consultation Experience"
                  className="form-input"
                />
              </div>

              {/* Category Field */}
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="form-select"
                >
                  {businessConfig.categories.filter(c => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Content Type Field (Segment Control) */}
              <div className="form-group">
                <label className="form-label">Content Type *</label>
                <div className="content-type-toggle-group">
                  <button
                    type="button"
                    className={`type-toggle-btn ${formContentType === 'video' ? 'active' : ''}`}
                    onClick={() => setFormContentType('video')}
                  >
                    <IconPlay className="w-4 h-4 mr-1.5 inline" />
                    <span>Video Testimony</span>
                  </button>
                  <button
                    type="button"
                    className={`type-toggle-btn ${formContentType === 'image' ? 'active' : ''}`}
                    onClick={() => setFormContentType('image')}
                  >
                    <IconImage className="w-4 h-4 mr-1.5 inline" />
                    <span>Image / Screenshot</span>
                  </button>
                </div>
              </div>

              {/* Short Description Field */}
              <div className="form-group">
                <label className="form-label">Short Description</label>
                <textarea
                  rows="3"
                  maxLength={280}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="A customer shares their follow-up feedback alongside laboratory results."
                  className="form-textarea"
                />
                <span className="char-counter">{formDescription.length}/280 chars</span>
              </div>

              {/* YouTube Link Field (Rendered for Video Content Type) */}
              {formContentType === 'video' && (
                <div className="form-group">
                  <label className="form-label">YouTube Video Link *</label>
                  <input
                    type="text"
                    value={formYoutubeUrl}
                    onChange={(e) => handleYoutubeUrlChange(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=XXXXXXXX"
                    className="form-input"
                  />
                  {youtubeError && <p className="form-field-error">{youtubeError}</p>}
                  
                  {/* Live YouTube Preview Card with Small Remove (X) Button */}
                  {extractedId && (
                    <div className="youtube-preview-box mt-2">
                      <div className="youtube-preview-header">
                        <span className="preview-label">Detected Video ID: <code>{extractedId}</code></span>
                        <button
                          type="button"
                          onClick={handleRemoveYoutubeVideo}
                          className="remove-video-btn"
                          aria-label="Remove YouTube video"
                          title="Remove video"
                        >
                          <IconX className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="preview-thumb-wrap">
                        <img 
                          src={`https://img.youtube.com/vi/${extractedId}/hqdefault.jpg`} 
                          alt="Video thumbnail preview" 
                          className="preview-img"
                        />
                        <div className="play-circle-preview">
                          <IconPlay className="w-6 h-6" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Supporting Images Field (Rendered for Image Content Type OR supporting video images) */}
              {(formContentType === 'image' || formContentType === 'video') && (
                <div className="form-group">
                  <label className="form-label">
                    {formContentType === 'image' ? 'Supporting Images / Screenshots *' : 'Optional Supporting Screenshots'}
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageFileSelect}
                    disabled={uploadingImages}
                    className="form-file-input"
                  />
                  {uploadingImages && <p className="text-muted-tag mt-1">Processing image preview...</p>}

                  {/* Uploaded Images Gallery with Small Corner Remove (X) Badges */}
                  {formImages.length > 0 && (
                    <div className="uploaded-gallery">
                      {formImages.map((imgUrl, index) => (
                        <div key={index} className="uploaded-thumb-box">
                          <img src={imgUrl} alt={`Upload ${index + 1}`} className="uploaded-img" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(imgUrl)}
                            className="remove-img-btn"
                            aria-label="Remove image"
                            title="Remove image"
                          >
                            <IconX className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Featured Toggle */}
              <div className="form-checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="form-checkbox"
                  />
                  <span>Mark as Featured Testimony</span>
                </label>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="modal-footer admin-form-footer">
              <div className="left-action-group">
                <button 
                  type="button" 
                  onClick={handleOpenPreview} 
                  className="btn btn-whatsapp-outline"
                >
                  Preview Card
                </button>
              </div>

              <div className="right-action-group">
                <button
                  type="button"
                  disabled={formSubmitting || uploadingImages}
                  onClick={() => handleSaveTestimony(false)}
                  className="btn btn-whatsapp-outline"
                >
                  {formSubmitting ? 'Saving...' : 'Save Draft'}
                </button>
                <button
                  type="button"
                  disabled={formSubmitting || uploadingImages}
                  onClick={() => handleSaveTestimony(true)}
                  className="btn btn-primary"
                >
                  {formSubmitting ? 'Publishing...' : 'Publish Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. LIVE CARD PREVIEW MODAL */}
      {previewTestimony && (
        <div className="preview-modal-overlay" onClick={() => setPreviewTestimony(null)}>
          <div className="modal-container preview-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-category">Card Preview</span>
              <button type="button" onClick={() => setPreviewTestimony(null)} className="modal-close-btn">
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <div className="modal-body p-4">
              <TestimonyCard testimony={previewTestimony} onSelect={() => {}} />
            </div>
          </div>
        </div>
      )}

      {/* 5. DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-container delete-confirm-modal">
            <h3 className="modal-title text-danger">Delete Testimony Permanently?</h3>
            <p className="modal-desc">Are you sure you want to delete this testimony? This action cannot be undone.</p>
            <div className="modal-footer-actions">
              <button type="button" onClick={() => setDeleteConfirmId(null)} className="btn btn-whatsapp-outline">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDelete} className="btn btn-danger">
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
