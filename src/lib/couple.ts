'use client';

const COUPLE_ID_KEY = 'omd_couple_id';

export function getCoupleId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(COUPLE_ID_KEY);
}

export function setCoupleId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(COUPLE_ID_KEY, id);
  // Also set cookie for middleware
  document.cookie = `omd_couple_id=${id}; path=/; max-age=${60 * 60 * 24 * 365}`;
}

export function clearCoupleId(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(COUPLE_ID_KEY);
  document.cookie = 'omd_couple_id=; path=/; max-age=0';
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
