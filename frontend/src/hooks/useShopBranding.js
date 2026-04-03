import { useEffect } from 'react';

/**
 * Applies the shop's primary_color as CSS variables on <html>.
 * Falls back gracefully if settings are missing.
 */
export function useShopBranding(shop) {
  useEffect(() => {
    if (!shop?.settings?.primary_color) return;

    const hex = shop.settings.primary_color;
    const root = document.documentElement;

    root.style.setProperty('--shop-primary', hex);
    root.style.setProperty('--shop-primary-dark', darken(hex, 12));
    root.style.setProperty('--shop-primary-light', lighten(hex, 90));
    root.style.setProperty('--shop-primary-12', hexToRgba(hex, 0.12));
    root.style.setProperty('--shop-primary-20', hexToRgba(hex, 0.20));

    return () => {
      // Reset to defaults when leaving the shop page
      root.style.removeProperty('--shop-primary');
      root.style.removeProperty('--shop-primary-dark');
      root.style.removeProperty('--shop-primary-light');
      root.style.removeProperty('--shop-primary-12');
      root.style.removeProperty('--shop-primary-20');
    };
  }, [shop?.settings?.primary_color]);
}

// ─── Color Helpers ─────────────────────────────────────────────────────────────

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3
    ? h.split('').map(c => c + c).join('')
    : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function hexToRgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function darken(hex, percent) {
  const { r, g, b } = hexToRgb(hex);
  const f = 1 - percent / 100;
  return `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`;
}

function lighten(hex, percent) {
  const { r, g, b } = hexToRgb(hex);
  const f = percent / 100;
  return `rgb(${Math.round(r + (255 - r) * f)},${Math.round(g + (255 - g) * f)},${Math.round(b + (255 - b) * f)})`;
}
