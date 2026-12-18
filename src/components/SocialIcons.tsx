import React from "react";
import { ArrowUpRight } from "lucide-react";

export const CONTACT_INFO = {
  phoneDisplay: "+91 96333 04449",
  phoneHref: "tel:+919633304449",
  whatsappDisplay: "+91 96333 04449",
  whatsappDigits: "919633304449",
  email: "ajit.navy@gmail.com",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=22.697478109264193%2C75.83228348320603",
} as const;

export function getWhatsAppUrl(
  message = "Hello, I would like to know more about Nair's Epigenetic Wellness."
): string {
  return `https://wa.me/${CONTACT_INFO.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

// Official social media URLs and WhatsApp number confirmed.
export const SOCIAL_LINKS = {
  youtube: {
    url: "https://www.youtube.com/@nairsepigeneticwellness-v2s/videos",
    handle: "@nairsepigeneticwellness-v2s",
    name: "YouTube",
    description: "Watch sessions, talks & wellbeing videos on YouTube",
  },
  facebook: {
    url: "https://www.facebook.com/share/1KSK64x7V4/?mibextid=wwXIfr",
    handle: "Nair's Epigenetic Wellness",
    name: "Facebook",
    description: "Follow community updates & events on Facebook",
  },
  instagram: {
    url: "https://www.instagram.com/new.therapy4u?knvt=MXZiNGFqa3A4cW93aw==",
    handle: "@new.therapy4u",
    name: "Instagram",
    description: "Follow daily psychological insights on Instagram",
  },
  linkedin: {
    url: "https://www.linkedin.com/in/nairsepigeneticwellness?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
    handle: "Nair's Epigenetic Wellness",
    name: "LinkedIn",
    description: "Connect for psychological wellness updates & institutional collaborations",
  },
  whatsapp: {
    url: getWhatsAppUrl(),
    handle: CONTACT_INFO.whatsappDisplay,
    name: "WhatsApp",
    description: "Message us directly on WhatsApp",
  },
};

export const FOUNDER_LINKS = {
  linkedin: {
    url: "https://www.linkedin.com/in/ajit-kumar-04b51323/",
    handle: "Ajit Kumar Nair",
    name: "LinkedIn",
    description: "Connect with Ajit Kumar Nair on LinkedIn",
  },
} as const;

export function LinkedInIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function YouTubeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  );
}

export function FacebookIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

/** Shared header and announcement bar social links. */
export const HEADER_SOCIAL_LINKS = [
  { name: "YouTube", url: SOCIAL_LINKS.youtube.url, icon: YouTubeIcon },
  { name: "Facebook", url: SOCIAL_LINKS.facebook.url, icon: FacebookIcon },
  { name: "Instagram", url: SOCIAL_LINKS.instagram.url, icon: InstagramIcon },
  { name: "LinkedIn", url: SOCIAL_LINKS.linkedin.url, icon: LinkedInIcon },
  { name: "WhatsApp", url: SOCIAL_LINKS.whatsapp.url, icon: WhatsAppIcon },
] as const;

/** Shared footer social channel pills. */
export const FOLLOW_SOCIAL_LINKS = [
  { name: "YouTube", url: SOCIAL_LINKS.youtube.url, icon: YouTubeIcon },
  { name: "Facebook", url: SOCIAL_LINKS.facebook.url, icon: FacebookIcon },
  { name: "Instagram", url: SOCIAL_LINKS.instagram.url, icon: InstagramIcon },
  { name: "LinkedIn", url: SOCIAL_LINKS.linkedin.url, icon: LinkedInIcon },
] as const;

/** External LinkedIn pill button linking to the founder's personal profile. */
export function FounderLinkedInLink({
  href = FOUNDER_LINKS.linkedin.url,
  personName = FOUNDER_LINKS.linkedin.handle,
  label = "LinkedIn",
  className = "inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#7D6335]/40 text-[#173D34] hover:bg-white text-xs sm:text-sm font-medium tracking-wide transition-all group",
}: {
  href?: string;
  personName?: string;
  label?: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Connect with ${personName} on LinkedIn`}
      className={className}
    >
      <LinkedInIcon className="w-4 h-4 text-[#7D6335] group-hover:text-[#173D34] transition-colors shrink-0" />
      <span>{label}</span>
      <ArrowUpRight className="w-3.5 h-3.5 text-[#7D6335] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
    </a>
  );
}
