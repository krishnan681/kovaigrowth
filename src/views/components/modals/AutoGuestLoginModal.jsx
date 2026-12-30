import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SignInPromptModal } from './SignInPromptModal';

const GUEST_LOGIN_COOKIE_NAME = 'kovaigrowth_guest_login_prompt_seen';

const EXCLUDED_PATHS = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/onboarding',
  '/auth/callback',
  '/privacy-policy',
  '/cookie-policy',
  '/terms-and-conditions'
]);

// Module-level fallback prevents re-opening across client navigation even if cookies are blocked
let guestLoginPromptHandledInMemory = false;

function readGuestLoginCookie() {
  if (typeof document === 'undefined' || !document.cookie) return false;
  const pairs = document.cookie.split(';');
  for (let i = 0; i < pairs.length; i += 1) {
    const trimmed = pairs[i].trim();
    if (!trimmed) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = decodeURIComponent(trimmed.slice(0, eqIndex).trim());
    if (key === GUEST_LOGIN_COOKIE_NAME) {
      return decodeURIComponent(trimmed.slice(eqIndex + 1).trim()) === '1';
    }
  }
  return false;
}

function writeGuestLoginCookie() {
  if (typeof document === 'undefined') return;
  const secureFlag =
    typeof window !== 'undefined' && window.location?.protocol === 'https:'
      ? '; Secure'
      : '';
  // Session cookie (no Max-Age/Expires) suppresses repeat popups for the entire browser session
  document.cookie = `${encodeURIComponent(
    GUEST_LOGIN_COOKIE_NAME
  )}=1; Path=/; SameSite=Lax${secureFlag}`;
}

function isBrowserReloadNavigation() {
  if (typeof window === 'undefined' || !window.performance) return false;
  try {
    const entries = window.performance.getEntriesByType?.('navigation');
    if (Array.isArray(entries) && entries.length > 0) {
      return entries[0]?.type === 'reload';
    }
    if (window.performance.navigation) {
      return window.performance.navigation.type === 1;
    }
  } catch {
    return false;
  }
  return false;
}

export function AutoGuestLoginModal({ user, authLoading, preloaderDone }) {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const markPromptSeen = useCallback(() => {
    guestLoginPromptHandledInMemory = true;
    writeGuestLoginCookie();
  }, []);

  const handleClose = useCallback(() => {
    markPromptSeen();
    setIsOpen(false);
  }, [markPromptSeen]);

  useEffect(() => {
    if (authLoading) return undefined;

    // Never flash the guest prompt if user is already signed in (or right after signing out)
    if (user) {
      guestLoginPromptHandledInMemory = true;
      setIsOpen(false);
      return undefined;
    }

    if (!preloaderDone) return undefined;

    if (EXCLUDED_PATHS.has(pathname)) {
      return undefined;
    }

    // Strict refresh protection: never show the login modal on browser reload/refresh
    if (isBrowserReloadNavigation()) {
      markPromptSeen();
      return undefined;
    }

    if (guestLoginPromptHandledInMemory || readGuestLoginCookie()) {
      return undefined;
    }

    const openTimer = window.setTimeout(() => {
      if (
        guestLoginPromptHandledInMemory ||
        readGuestLoginCookie() ||
        isBrowserReloadNavigation()
      ) {
        return;
      }
      // Stamp seen immediately on open so refreshing while open still keeps it suppressed
      markPromptSeen();
      setIsOpen(true);
    }, 250);

    return () => window.clearTimeout(openTimer);
  }, [authLoading, user, preloaderDone, pathname, markPromptSeen]);

  return (
    <SignInPromptModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Sign In to KovaiGrowth"
      message="Sign in or create a free account to unlock business contact details, save favourites, and send direct enquiries."
    />
  );
}
