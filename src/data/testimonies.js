/**
 * Development / Placeholder Dataset for Testimony Hub (Phase 2)
 * 
 * Configured for Bashman Natural Solutions using the 9 starting categories.
 * Real media files (4 videos + screenshot images) will be inserted when provided.
 * 
 * Schema Fields:
 * - id: unique string key
 * - title: concise title
 * - category: category key matching businessConfig.categories
 * - shortDescription: concise summary (kept short per public display principle)
 * - mediaType: "video" | "image" | "both"
 * - youtubeId: optional YouTube video key (loaded dynamically ONLY in modal)
 * - thumbnail: optional custom thumbnail image URL
 * - imageUrl: optional screenshot image URL
 * - caption: optional screenshot caption
 * - altText: optional accessibility alt text
 * - featured: boolean flag
 * - published: boolean flag
 * - displayName: OPTIONAL customer name/initials (can be empty string or omitted)
 * - date: OPTIONAL date string (can be empty string or omitted)
 * - order: sorting index
 */

export const dummyTestimonies = [
  {
    id: "testimony-01",
    title: "Customer Experience 01 — Consultation & Routine Feedback",
    category: "Hepatitis",
    shortDescription: "Customer observations following consultation and natural wellness guidance.",
    mediaType: "video",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80",
    featured: true,
    published: true,
    displayName: "Customer A. O.",
    date: "August 2026",
    order: 1
  },
  {
    id: "testimony-02",
    title: "Customer Experience 02 — WhatsApp Message Feedback",
    category: "Infertility",
    shortDescription: "Screenshot confirmation of product packaging and usage instructions.",
    mediaType: "image",
    imageUrl: "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80",
    thumbnail: "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=600&q=80",
    caption: "WhatsApp chat screenshot confirming delivery and routine instructions.",
    altText: "WhatsApp conversation feedback image",
    featured: true,
    published: true,
    // OPTIONAL: Both displayName and date omitted intentionally to verify clean UI rendering
    displayName: "",
    date: "",
    order: 2
  },
  {
    id: "testimony-03",
    title: "Customer Experience 03 — Video & Messaging Notes",
    category: "Fibroid",
    shortDescription: "Video feedback accompanied by written WhatsApp customer notes.",
    mediaType: "both",
    youtubeId: "dQw4w9WgXcQ",
    imageUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
    thumbnail: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80",
    caption: "Written notes shared alongside video testimony.",
    altText: "Customer written feedback screenshot",
    featured: true,
    published: true,
    displayName: "Client M. I.",
    date: "", // Date omitted
    order: 3
  },
  {
    id: "testimony-04",
    title: "Customer Experience 04 — Product Package Review",
    category: "Gall bladder & kidney stone",
    shortDescription: "Feedback noting satisfaction with product quality and natural formulation.",
    mediaType: "video",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1512290900673-7002b5417339?auto=format&fit=crop&w=600&q=80",
    featured: false,
    published: true,
    displayName: "O. B.",
    date: "May 2026",
    order: 4
  },
  {
    id: "testimony-05",
    title: "Customer Experience 05 — WhatsApp Feedback Screenshot",
    category: "Infection",
    shortDescription: "Direct customer messaging sharing appreciation for timely support.",
    mediaType: "image",
    imageUrl: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=800&q=80",
    thumbnail: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=600&q=80",
    caption: "Direct WhatsApp feedback screenshot.",
    altText: "WhatsApp messaging screenshot",
    featured: false,
    published: true,
    displayName: "", // Omitted name
    date: "", // Omitted date
    order: 5
  },
  {
    id: "testimony-06",
    title: "Customer Experience 06 — Wellness Routine Feedback",
    category: "HBP",
    shortDescription: "Observations regarding natural herbal integration into daily routine.",
    mediaType: "video",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80",
    featured: false,
    published: true,
    displayName: "", // Omitted name
    date: "March 2026",
    order: 6
  },
  {
    id: "testimony-07",
    title: "Customer Experience 07 — Messaging Support Feedback",
    category: "Ulcer",
    shortDescription: "Feedback on quick customer care responses and clear product advice.",
    mediaType: "image",
    imageUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80",
    thumbnail: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    caption: "Customer messaging feedback image.",
    altText: "Customer service screenshot",
    featured: false,
    published: true,
    displayName: "",
    date: "",
    order: 7
  },
  {
    id: "testimony-08",
    title: "Customer Experience 08 — Daily Program Feedback",
    category: "Asthma",
    shortDescription: "Video commentary on herbal wellness routine experience.",
    mediaType: "video",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "", // Fallback SVG placeholder
    featured: false,
    published: true,
    displayName: "",
    date: "",
    order: 8
  },
  {
    id: "testimony-09",
    title: "Customer Experience 09 — Routine Observation Notes",
    category: "Sickle Cell Anemia",
    shortDescription: "Client feedback regarding natural herbal care guidance.",
    mediaType: "video",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
    featured: false,
    published: true,
    displayName: "Client T. S.",
    date: "January 2026",
    order: 9
  }
];
