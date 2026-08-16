import { db, isFirebaseConfigured } from './firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  where
} from 'firebase/firestore';

/**
 * Data Access Layer for Testimony Landing Page & Content Manager
 * Cloud Firestore Integration for project 'bashman-af0e8'
 */
export const testimonyService = {
  /**
   * Helper: Automatically extract YouTube Video ID from full URL or return ID if already clean
   */
  extractYoutubeId(urlOrId) {
    if (!urlOrId || typeof urlOrId !== 'string') return null;
    const str = urlOrId.trim();
    if (!str) return null;

    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
      return str;
    }

    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = str.match(regExp);

    return (match && match[2].length === 11) ? match[2] : null;
  },

  /**
   * Centralized Firestore Data Sanitizer
   * Validates required fields based on explicit contentType ('video' | 'image'),
   * enforces proper data types, and guarantees 0 'undefined' keys.
   */
  sanitizeTestimonyData(data) {
    if (!data || typeof data !== 'object') {
      throw new Error("Invalid testimony data object.");
    }

    const title = (data.title || '').trim();
    if (!title) {
      throw new Error("Please enter a testimony title.");
    }

    const category = (data.category || '').trim();
    if (!category) {
      throw new Error("Please select a category.");
    }

    // Explicit contentType determination ('video' or 'image')
    const rawType = data.contentType ? data.contentType.toString().toLowerCase().trim() : '';
    let contentType = rawType === 'image' ? 'image' : (rawType === 'video' ? 'video' : '');

    // If contentType not explicitly specified, infer from media presence
    const rawYoutube = data.youtubeId || data.youtubeUrl || '';
    const cleanYoutubeId = rawYoutube ? this.extractYoutubeId(rawYoutube) : null;
    const images = Array.isArray(data.images) ? data.images.filter(img => typeof img === 'string' && img.trim().length > 0) : (data.imageUrl ? [data.imageUrl.trim()] : []);

    if (!contentType) {
      contentType = cleanYoutubeId ? 'video' : 'image';
    }

    // STRICT VALIDATION FOR PUBLISHING
    if (data.published) {
      if (contentType === 'video') {
        if (!cleanYoutubeId) {
          throw new Error("Please add a valid YouTube video link for a video testimony.");
        }
      } else if (contentType === 'image') {
        if (images.length === 0) {
          throw new Error("Please add at least one image for an image testimony.");
        }
      }
    }

    // Required fields base
    const sanitized = {
      title,
      category,
      contentType,
      featured: Boolean(data.featured),
      published: Boolean(data.published),
      order: typeof data.order === 'number' && !isNaN(data.order) ? data.order : 0
    };

    // 1. Description (omit if empty)
    const description = (data.description || data.shortDescription || '').trim();
    if (description) {
      sanitized.description = description;
      sanitized.shortDescription = description;
    }

    // 2. YouTube Video ID (Included only if video contentType AND valid ID exists)
    if (contentType === 'video' && cleanYoutubeId) {
      sanitized.youtubeId = cleanYoutubeId;
    }

    // 3. Supporting Images (Included if valid images exist)
    if (images.length > 0) {
      sanitized.images = images;
      sanitized.imageUrl = images[0];
    }

    // 4. Thumbnail (Image 1 or YouTube HQ thumbnail or custom)
    const thumbnail = (data.thumbnail || '').trim();
    if (thumbnail) {
      sanitized.thumbnail = thumbnail;
    } else if (contentType === 'image' && images.length > 0) {
      sanitized.thumbnail = images[0];
    } else if (contentType === 'video' && cleanYoutubeId) {
      sanitized.thumbnail = `https://img.youtube.com/vi/${cleanYoutubeId}/hqdefault.jpg`;
    }

    // Safety Guarantee: Delete any undefined key
    Object.keys(sanitized).forEach(key => {
      if (sanitized[key] === undefined) {
        delete sanitized[key];
      }
    });

    return sanitized;
  },

  /**
   * Helper to normalize a raw Firestore document safely into public testimony model
   */
  normalizeTestimonyDoc(docId, data) {
    const rawYoutube = data.youtubeId || data.YoutubeId || "";
    const cleanYoutubeId = rawYoutube ? this.extractYoutubeId(rawYoutube) : "";
    const images = Array.isArray(data.images) ? data.images : (data.imageUrl ? [data.imageUrl] : []);

    // Safe inference for existing records without explicit contentType
    const rawType = (data.contentType || data.ContentType || '').toString().toLowerCase().trim();
    let contentType = 'video';
    if (rawType === 'image' || rawType === 'video') {
      contentType = rawType;
    } else if (!cleanYoutubeId && images.length > 0) {
      contentType = 'image';
    }

    // Calculate public mediaType for frontend UI
    let mediaType = contentType;
    if (contentType === 'video' && images.length > 0) {
      mediaType = 'both';
    }

    const firstImage = images[0] || "";
    let thumbnail = (data.thumbnail || data.Thumbnail || "").trim();
    if (!thumbnail) {
      if (contentType === 'image' && firstImage) {
        thumbnail = firstImage;
      } else if (cleanYoutubeId) {
        thumbnail = `https://img.youtube.com/vi/${cleanYoutubeId}/hqdefault.jpg`;
      }
    }

    return {
      id: docId,
      title: data.title || data.Title || "Untitled Testimony",
      category: data.category || data.Category || "General Wellness",
      contentType,
      mediaType,
      description: data.description || data.Description || data.shortDescription || "",
      shortDescription: data.shortDescription || data.description || "",
      youtubeId: cleanYoutubeId,
      thumbnail,
      images,
      imageUrl: firstImage,
      featured: data.featured !== undefined ? Boolean(data.featured) : true,
      published: data.published !== false,
      order: typeof data.order === 'number' ? data.order : 0,
      createdAt: data.createdAt || new Date().toISOString()
    };
  },

  /**
   * Fetch published testimonies from Cloud Firestore for public landing page
   */
  async getPublishedTestimonies() {
    if (!isFirebaseConfigured || !db) {
      throw new Error("Cloud Firestore is not initialized in firebase.js");
    }

    const testimoniesRef = collection(db, 'testimonies');
    let querySnapshot;

    try {
      const q = query(testimoniesRef, where('published', '==', true));
      querySnapshot = await getDocs(q);
    } catch (e) {
      querySnapshot = await getDocs(testimoniesRef);
    }

    const firestoreDocs = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const isPublished = data.published !== false;

      if (isPublished) {
        firestoreDocs.push(this.normalizeTestimonyDoc(docSnap.id, data));
      }
    });

    return firestoreDocs;
  },

  /**
   * Fetch ALL testimonies (Published & Drafts) for Admin Manager
   */
  async getAllTestimonies() {
    if (!isFirebaseConfigured || !db) {
      throw new Error("Cloud Firestore is not initialized.");
    }

    const testimoniesRef = collection(db, 'testimonies');
    const querySnapshot = await getDocs(testimoniesRef);

    const firestoreDocs = [];
    querySnapshot.forEach((docSnap) => {
      firestoreDocs.push(this.normalizeTestimonyDoc(docSnap.id, docSnap.data()));
    });

    return firestoreDocs;
  },

  /**
   * Create a new testimony in Cloud Firestore with single optimized write
   */
  async createTestimony(data) {
    if (!db) throw new Error("Cloud Firestore is uninitialized.");

    const sanitizedPayload = this.sanitizeTestimonyData(data);
    sanitizedPayload.createdAt = new Date().toISOString();

    const docRef = await addDoc(collection(db, 'testimonies'), sanitizedPayload);
    return { id: docRef.id, ...sanitizedPayload };
  },

  /**
   * Update an existing testimony document in Cloud Firestore with single optimized write
   */
  async updateTestimony(id, data) {
    if (!db) throw new Error("Cloud Firestore is uninitialized.");
    if (!id) throw new Error("Document ID is required for update.");

    const sanitizedPayload = this.sanitizeTestimonyData(data);
    sanitizedPayload.updatedAt = new Date().toISOString();

    const docRef = doc(db, 'testimonies', id);
    await updateDoc(docRef, sanitizedPayload);
    return { id, ...sanitizedPayload };
  },

  /**
   * Delete a testimony document permanently from Cloud Firestore
   */
  async deleteTestimony(id) {
    if (!db) throw new Error("Cloud Firestore is uninitialized.");
    const docRef = doc(db, 'testimonies', id);
    await deleteDoc(docRef);
  }
};
