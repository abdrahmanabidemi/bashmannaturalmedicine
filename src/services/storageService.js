import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

/**
 * Firebase Storage Service for Supporting Testimony Images
 * Storage path structure: testimonies/[testimonyId]/[timestamp]_[filename]
 */
export const storageService = {
  /**
   * Upload an image file to Firebase Storage
   * @param {File} file Image file object
   * @param {string} testimonyId Unique testimony identifier
   * @returns {Promise<string>} Download URL of the uploaded image
   */
  async uploadSupportingImage(file, testimonyId = 'draft') {
    if (!storage) {
      throw new Error("Firebase Storage is not initialized.");
    }

    // File type validation
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      throw new Error("Invalid file format. Please select a JPG, PNG, or WebP image.");
    }

    // 5MB File size validation
    const maxSizeInBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      throw new Error("File size exceeds 5MB limit. Please upload a smaller image.");
    }

    try {
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `testimonies/${testimonyId}/${Date.now()}_${cleanFileName}`;
      const storageRef = ref(storage, storagePath);

      const snapshot = await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);

      return downloadUrl;
    } catch (err) {
      console.warn("Storage upload error:", err.message);
      throw new Error("Some images could not be uploaded. Please check Storage rules and try again.");
    }
  },

  /**
   * Delete an image from Storage by download URL
   */
  async deleteImageByUrl(url) {
    if (!storage || !url) return;
    try {
      const imageRef = ref(storage, url);
      await deleteObject(imageRef);
    } catch (err) {
      console.warn("Storage delete note:", err.message);
    }
  }
};
