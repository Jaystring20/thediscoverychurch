// Meta Pixel utility hook for tracking events
// Only fires events when user has accepted cookies

const COOKIE_CONSENT_KEY = "cookie-consent";

// Replace with your actual Meta Pixel ID
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID || "";

// Check if user has accepted cookies
export const hasTrackingConsent = (): boolean => {
  if (typeof window === "undefined") return false;
  const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
  return consent === "accepted";
};

// Declare fbq type for TypeScript
declare global {
  interface Window {
    fbq: (...args: unknown[]) => void;
    _fbq: (...args: unknown[]) => void;
  }
}

// Initialize Meta Pixel
export const initMetaPixel = (): void => {
  if (!META_PIXEL_ID || typeof window === "undefined") {
    console.warn("Meta Pixel ID not configured");
    return;
  }

  if (!hasTrackingConsent()) {
    console.log("Meta Pixel: Waiting for user consent");
    return;
  }

  // Initialize fbq if not already done
  if (!window.fbq) {
    console.warn("Meta Pixel script not loaded");
    return;
  }

  window.fbq("init", META_PIXEL_ID);
  window.fbq("track", "PageView");
  console.log("Meta Pixel initialized with ID:", META_PIXEL_ID);
};

// Track PageView event
export const trackPageView = (): void => {
  if (!hasTrackingConsent() || !window.fbq) return;
  window.fbq("track", "PageView");
};

// Track ViewContent event (for key pages like Anniversary, Events, etc.)
export const trackViewContent = (
  contentName: string,
  contentCategory: string,
  contentId?: string
): void => {
  if (!hasTrackingConsent() || !window.fbq) return;
  window.fbq("track", "ViewContent", {
    content_name: contentName,
    content_category: contentCategory,
    content_ids: contentId ? [contentId] : undefined,
  });
};

// Track when user starts registration process
export const trackInitiateRegistration = (eventName?: string): void => {
  if (!hasTrackingConsent() || !window.fbq) return;
  window.fbq("track", "InitiateCheckout", {
    content_name: eventName || "Event Registration",
    content_category: "Registration",
  });
};

// Track successful registration
export const trackCompleteRegistration = (
  eventName: string,
  value?: number,
  currency?: string
): void => {
  if (!hasTrackingConsent() || !window.fbq) return;
  window.fbq("track", "CompleteRegistration", {
    content_name: eventName,
    value: value || 0,
    currency: currency || "NGN",
  });
};

// Track newsletter signups (Lead event)
export const trackLead = (leadType: string, source?: string): void => {
  if (!hasTrackingConsent() || !window.fbq) return;
  window.fbq("track", "Lead", {
    content_name: leadType,
    content_category: source || "Newsletter",
  });
};

// Track custom events
export const trackCustomEvent = (
  eventName: string,
  params?: Record<string, unknown>
): void => {
  if (!hasTrackingConsent() || !window.fbq) return;
  window.fbq("trackCustom", eventName, params);
};

// Hook for components that need to track on mount
export const useMetaPixel = () => {
  return {
    trackPageView,
    trackViewContent,
    trackInitiateRegistration,
    trackCompleteRegistration,
    trackLead,
    trackCustomEvent,
    hasConsent: hasTrackingConsent,
  };
};
