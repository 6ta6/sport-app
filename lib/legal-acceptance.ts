import { useSyncExternalStore } from 'react';

// Increment when a revised set of terms requires a fresh acceptance.
export const TERMS_VERSION = '1';
export const TERMS_STORAGE_KEY = 'athletic-system:accepted-terms';
const termsChanged = 'athletic-system:terms-changed';

function subscribe(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === TERMS_STORAGE_KEY || event.key === null) callback();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(termsChanged, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(termsChanged, callback);
  };
}

function getAcceptance() {
  try {
    return localStorage.getItem(TERMS_STORAGE_KEY) === TERMS_VERSION;
  } catch {
    return false;
  }
}

export function useLegalAcceptance() {
  return useSyncExternalStore(subscribe, getAcceptance, () => null);
}

export function acceptTerms() {
  try {
    localStorage.setItem(TERMS_STORAGE_KEY, TERMS_VERSION);
    if (!getAcceptance()) return false;
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(termsChanged));
  return true;
}
