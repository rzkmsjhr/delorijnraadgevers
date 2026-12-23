/** Links built from the contact details in the site settings. */

/** "026-3037303" → "tel:+31263037303" */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return `tel:${digits.startsWith('0') ? `+31${digits.slice(1)}` : `+${digits}`}`;
}

export function mailHref(email: string, subject?: string): string {
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
}

/** Directions in Google Maps, as a link: nothing from Google loads on this site. */
export function routeHref(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}
