/**
 * Single source of truth for absolute site URL and brand constants used by
 * metadata, JSON-LD, and the sitemap.
 *
 * `url` is the canonical production domain — metadataBase, canonical URLs,
 * JSON-LD, sitemap.xml and the product links in WhatsApp messages all derive
 * from it. The bare domain is canonical; www should redirect to it.
 */
export const SITE = {
  name: "MelCrochet Gifted Hands",
  shortName: "MelCrochet",
  url: "https://melcrochet.co.za",
  description:
    "Contemporary handmade crochet fashion, blankets, bags and gifts, made to order in South Africa. Order via WhatsApp.",
  tagline: "Providing Warmth, Comfort & Timeless Handmade Creations",
  email: "buchiemel@gmail.com",
  whatsappNumber: "27670590600",
  whatsappDisplay: "067 059 0600",
  instagram: "https://www.instagram.com/melcrochet_giftedhands",
  instagramHandle: "@melcrochet_giftedhands",
  youtube: "https://www.youtube.com/@melcrochets-85",
  youtubeHandle: "@melcrochets-85",
  facebook: "https://www.facebook.com/profile.php?id=100064727240793",
  locality: "Johannesburg",
  hours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "08:00",
    closes: "17:00",
  },
  /**
   * Google Search Console HTML-tag verification token (public — it is
   * published in every page's <head>). GOOGLE_SITE_VERIFICATION overrides it.
   * Keep this tag even after verifying: removing it un-verifies the property.
   */
  googleSiteVerification: "q7KeLbFyJxBKagn5PtSmIqZfZ7shGhmffnbde2iia2s",
} as const;

/** Click-to-call link for the business number (the same number as WhatsApp). */
export const PHONE_HREF = `tel:+${SITE.whatsappNumber}`;

// TODO(melcrochet): supply real content after verification.
export const DEPOSIT_LINK: string | null = null;
export const GBP_URL: string | null = null;
export const REVIEW_URL: string | null = null;
export const PROPOSED_EMAIL = "hello@melcrochet.co.za";
