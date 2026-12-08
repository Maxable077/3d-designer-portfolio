import { studio } from "@/data/studio";

export type Testimonial = { quote: string; name: string; role: string; company: string; verified: boolean };

// Empty until the owner supplies quotes from real clients who agreed to be quoted by name.
// The three quotes of the old site were never confirmed as real and are not carried over
// (they remain in git history, in the old TestimonialCarousel.tsx).
// Owner: add a real quote here with verified set to true, then set
// studio.testimonialsVerified to true in src/data/studio.ts.
export const testimonials: Testimonial[] = [];

/** Only quotes marked verified, and only once the studio switch is on. */
export function verifiedTestimonials(): Testimonial[] {
  if (!studio.testimonialsVerified) return [];
  return testimonials.filter((testimonial) => testimonial.verified);
}
