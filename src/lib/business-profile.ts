"use client";

export interface SavedBusinessProfile {
  name: string;
  taxId: string;
  address: string;
  currency: string;
  notes: string;
  logoDataUrl?: string;
}

const PROFILE_KEY = "officetools:business-profile";

export function loadBusinessProfile(): SavedBusinessProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedBusinessProfile;
  } catch {
    return null;
  }
}

export function saveBusinessProfile(profile: SavedBusinessProfile): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota exceeded on optional logo
  }
}

export function clearBusinessProfile(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PROFILE_KEY);
}
