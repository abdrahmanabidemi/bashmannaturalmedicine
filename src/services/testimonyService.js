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
   * Validates required fields, omits optional fields if empty/missing,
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

    // Required fields base
    const sanitized = {
      title,
      category,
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

    // 2. YouTube Video ID (omit if missing/empty)
    const rawYoutube = data.youtubeId || data.youtubeUrl || '';
    if (rawYoutube && typeof rawYoutube === 'string' && rawYoutube.trim().length > 0) {
      const cleanId = testimonyService.extractYoutubeId(rawYoutube);
      if (cleanId) {
        sanitized.youtubeId = cleanId;
      } else {
        throw new Error("Please enter a valid YouTube video link (e.g. https://www.youtube.com/watch?v=...).");
      }
    }

    // 3. Supporting Images (omit if empty array / missing)
    if (Array.isArray(data.images)) {
      const validImages = data.images.filter(img => typeof img === 'string' && img.trim().length > 0);
      if (validImages.length > 0) {
        sanitized.images = validImages;
        sanitized.imageUrl = validImages[0];
      }
    } else if (typeof data.imageUrl === 'string' && data.imageUrl.trim().length > 0) {
      sanitized.images = [data.imageUrl.trim()];
      sanitized.imageUrl = data.imageUrl.trim();
    }

    // 4. Thumbnail (omit if missing, fallback to YouTube HQ thumb if video exists)
    const thumbnail = (data.thumbnail || '').trim();
    if (thumbnail) {
      sanitized.thumbnail = thumbnail;
    } else if (sanitized.youtubeId) {
      sanitized.thumbnail = `https://img.youtube.com/vi/${sanitized.youtubeId}/hqdefault.jpg`;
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
        firestoreDocs.push({
          id: docSnap.id,
          title: data.title || data.Title || "Untitled Testimony",
          category: data.category || data.Category || "Infertility",
          description: data.description || data.Description || data.shortDescription || "",
          shortDescription: data.shortDescription || data.description || "",
          youtubeId: data.youtubeId || data.YoutubeId || "",
          thumbnail: data.thumbnail || data.Thumbnail || "",
          images: Array.isArray(data.images) ? data.images : (data.imageUrl ? [data.imageUrl] : []),
          imageUrl: data.imageUrl || (Array.isArray(data.images) && data.images.length > 0 ? data.images[0] : ""),
          featured: data.featured !== undefined ? Boolean(data.featured) : true,
          published: true,
          order: typeof data.order === 'number' ? data.order : 0,
          createdAt: data.createdAt || new Date().toISOString()
        });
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
      const data = docSnap.data();
      firestoreDocs.push({
        id: docSnap.id,
        title: data.title || data.Title || "Untitled Testimony",
        category: data.category || data.Category || "General Wellness",
        description: data.description || data.shortDescription || "",
        shortDescription: data.shortDescription || data.description || "",
        youtubeId: data.youtubeId || "",
        thumbnail: data.thumbnail || "",
        images: Array.isArray(data.images) ? data.images : (data.imageUrl ? [data.imageUrl] : []),
        imageUrl: data.imageUrl || (Array.isArray(data.images) && data.images.length > 0 ? data.images[0] : ""),
        featured: Boolean(data.featured),
        published: data.published !== false,
        order: typeof data.order === 'number' ? data.order : 0,
      });
    });

    return firestoreDocs;
  },

  /**
   * Create a new testimony in Cloud Firestore with sanitized payload
   */
  async createTestimony(data) {
    if (!db) throw new Error("Cloud Firestore is uninitialized.");

    const sanitizedPayload = this.sanitizeTestimonyData(data);
    sanitizedPayload.createdAt = new Date().toISOString();

    const docRef = await addDoc(collection(db, 'testimonies'), sanitizedPayload);
    return { id: docRef.id, ...sanitizedPayload };
  },

  /**
   * Update an existing testimony document in Cloud Firestore with sanitized payload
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
