// Google reviews. Customers review Acharya Foods on its Google Business Profile.
//
// The review buttons, the map and the footer link appear only once the profile's review link is
// known, because before that Google has no "Acharya Foods" to review (a Maps search finds the
// ward office instead). To switch them on, put the link here (Google Business Profile →
// "Ask for reviews" → copy the link, e.g. https://g.page/r/XXXX/review), or set
// "contact.googleReviewUrl" (and optionally "contact.googleMapsUrl") in content/site.json.
import { content } from '../content';

const REVIEW_LINK = '';

const contact = content.contact as typeof content.contact & { googleReviewUrl?: string; googleMapsUrl?: string };
const searchText = `${content.site.name}, ${contact.addressLine}`;

/** Opens the business on Google Maps (its reviews and rating are there). */
export function googleMapsUrl(): string {
  return contact.googleMapsUrl?.trim() || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchText)}`;
}

/** Opens Google's "Write a review" box. Empty until the link is set. */
export function googleReviewUrl(): string {
  return contact.googleReviewUrl?.trim() || REVIEW_LINK;
}

/** True once there is a Google profile to send customers to. */
export const hasGoogleReviews = () => googleReviewUrl() !== '';

/** A map of the business that needs no key: Google shows its name, rating and reviews link. */
export function googleMapEmbedUrl(): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(searchText)}&z=15&output=embed`;
}
