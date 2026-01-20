import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { initMetaPixel, trackPageView, hasTrackingConsent } from "@/hooks/useMetaPixel";

const COOKIE_CONSENT_KEY = "cookie-consent";

export const MetaPixelProvider = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();

  // Initialize pixel on first load if consent exists
  useEffect(() => {
    if (hasTrackingConsent()) {
      initMetaPixel();
    }
  }, []);

  // Track page views on route change
  useEffect(() => {
    if (hasTrackingConsent()) {
      trackPageView();
    }
  }, [location.pathname]);

  // Listen for consent changes (when user clicks accept)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === COOKIE_CONSENT_KEY && e.newValue === "accepted") {
        initMetaPixel();
      }
    };

    // Also check periodically for same-tab consent changes
    const checkConsent = () => {
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (consent === "accepted" && window.fbq) {
        // Pixel already initialized, just ensure PageView is tracked
        return;
      }
      if (consent === "accepted") {
        initMetaPixel();
      }
    };

    // Listen for storage events (cross-tab)
    window.addEventListener("storage", handleStorageChange);

    // Check for consent changes from same tab (via custom event)
    const handleConsentChange = () => checkConsent();
    window.addEventListener("cookieConsentChanged", handleConsentChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cookieConsentChanged", handleConsentChange);
    };
  }, []);

  return <>{children}</>;
};
