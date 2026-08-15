/**
 * Business Configuration for Bashman Natural Solutions
 * 
 * Reusable system architecture:
 * All business-specific details live here so the Testimony Hub UI components
 * can be reused for other healthcare & wellness clients with minimal changes.
 */

export const businessConfig = {
  businessName: "Bashman Natural Solutions",
  tagline: "Natural Wellness & Patient-Centered Solutions",
  shortAbout: "Restoring vitality and supporting natural health through pure herbal remedies, holistic guidance, and dedicated wellness care.",
  fullAbout: "Bashman Natural Solutions is dedicated to promoting holistic health and well-being through natural remedies, wellness education, and personalized customer care. Our approach combines traditional wellness wisdom with quality standards to support your journey toward optimal health.",
  
  // WhatsApp Configuration
  whatsappNumber: "+2348123456789", // Formatted string for display
  whatsappRawNumber: "2348123456789", // Clean digits for wa.me API link
  whatsappDefaultMessage: "Hello Bashman Natural Solutions, I am visiting your Testimony Hub and would like to learn more about your natural wellness products.",
  
  // Editorial Pillars / Trust Factors
  pillars: [
    { title: "Pure Ingredients", description: "Thoughtfully selected natural botanicals and wellness formulations." },
    { title: "Personalized Support", description: "Dedicated customer care tailored to individual wellness journeys." },
    { title: "Verified Experiences", description: "Authentic customer feedback from real wellness product users." }
  ],

  /**
   * APPROVED STARTING CATEGORIES FOR BASHMAN NATURAL SOLUTIONS:
   * Reusable architecture allows additional categories to be added here
   * without modifying any UI components.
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
    primary: "#1b4332",       // Deep Forest Emerald
    primaryLight: "#2d6a4f",  // Soft Forest
    accent: "#c99a64",        // Warm Earth / Muted Gold Accent
    bgLight: "#f7f9f7",       // Soft Sage / Tonal Healthcare White
    cardBg: "#ffffff",        // Pure Crisp White
    textPrimary: "#1a2520",   // Deep Charcoal Slate
    textMuted: "#526359",     // Soft Muted Sage Charcoal
    border: "#d8e2dc",        // Delicate Border Slate
  }
};
