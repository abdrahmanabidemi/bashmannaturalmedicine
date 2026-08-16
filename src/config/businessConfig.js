/**
 * Business Configuration for Bashman Natural Medicine
 * 
 * Reusable system architecture:
 * All business-specific details live here so the Testimony Hub UI components
 * can be reused with minimal changes.
 */

export const businessConfig = {
  businessName: "Bashman Natural Medicine",
  tagline: "Natural Medicine Care & Health Guidance",
  shortAbout: "Bashman Natural Medicine is a natural healthcare centre providing natural medicine care and health guidance for people dealing with different health challenges.",
  fullAbout: "Bashman Natural Medicine is a natural healthcare centre providing natural medicine care and health guidance for people dealing with different health challenges. For us, every person's health journey is different. These testimonies give people an opportunity to hear directly from those who have experienced our care.",
  
  // WhatsApp Configuration — Official Business Number
  whatsappNumber: "+234 806 309 1501", // Formatted string for display
  whatsappRawNumber: "2348063091501", // Clean digits for wa.me API link
  whatsappDefaultMessage: "Hello Bashman Natural Medicine, I am visiting your Testimony Hub and would like to learn more about your natural medicine care.",
  
  // Editorial Pillars / Trust Factors
  pillars: [
    { title: "Pure Botanicals", description: "Thoughtfully selected natural herbal formulations." },
    { title: "Personalized Support", description: "Dedicated care tailored to individual health journeys." },
    { title: "Verified Experiences", description: "Authentic customer feedback from real patients." }
  ],

  /**
   * APPROVED STARTING CATEGORIES FOR BASHMAN NATURAL MEDICINE:
   */
  categories: [
    "All",
    "Hepatitis",
    "Infertility",
    "Fibroid",
    "Gall bladder & kidney stone",
    "Infection",
    "HBP",
    "Ulcer",
    "Asthma",
    "Sickle Cell Anemia"
  ],

  // Brand Theme Tokens (used in CSS variables)
  theme: {
    primary: "#063b2c",       // Official Deep Botanical Forest Green
    primaryLight: "#0b4d3a",  // Soft Forest
    accent: "#8acb88",        // Fresh Herbal Leaf Light Green
    bgLight: "#f8faf9",       // Soft Herbal White
    cardBg: "#ffffff",        // Pure Crisp White
    textPrimary: "#0a1f18",   // Deep Forest Charcoal
    textMuted: "#5e7368",     // Soft Muted Green
    border: "#d2ded7",        // Hairline Border
  }
};
