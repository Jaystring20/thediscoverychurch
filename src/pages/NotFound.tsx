import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

// A device that visited before may still run an older saved copy of the app that doesn't know
// newer pages. Before showing a 404, fetch the latest version and reload once.
const RETRY_KEY = "not-found-retried";

async function loadLatestVersion() {
  if ("serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.update().catch(() => undefined);
  }
  if ("caches" in window) {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
  }
}

const NotFound = () => {
  const location = useLocation();
  const [retrying, setRetrying] = useState(() => {
    try {
      return sessionStorage.getItem(RETRY_KEY) !== location.pathname;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!retrying) {
      console.error("404 Error: User attempted to access non-existent route:", location.pathname);
      return;
    }
    try {
      sessionStorage.setItem(RETRY_KEY, location.pathname);
    } catch {
      setRetrying(false);
      return;
    }
    loadLatestVersion().finally(() => window.location.reload());
  }, [retrying, location.pathname]);

  if (retrying) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <Link to="/" className="text-primary underline hover:text-primary/90">
          Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
