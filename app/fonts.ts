import { DM_Serif_Display, Unbounded, Geist_Mono, Geist_Pixel } from "next/font/google";

// Variable weight, so every weight class (font-thin … font-bold) works.
export const geistMonoFont = Geist_Mono({ subsets: ['latin'], weight: 'variable', style: ['normal', 'italic'], variable: "--font-geist-mono", display: 'swap' });
// Only one weight (400) and no weight axis, so font-light/thin do nothing on it.
// Footer-only, so no preload: nothing above the fold uses it.
export const geistPixelFont = Geist_Pixel({ subsets: ['latin'], weight: '400', variable: "--font-geist-pixel", display: 'swap', preload: false });
export const unboundedFont = Unbounded({ subsets: ['latin'], weight: ['200', '400', '500', '700'], style: ['normal'], variable: "--font-unbounded", display: 'swap' });
// Used once, on the contact form's success message, so it isn't worth a
// preload on every page; it downloads on demand when that text renders.
export const dmSerifFont = DM_Serif_Display({ subsets: ['latin'], weight: '400', style: ['italic'], variable: "--font-dmserif", display: 'swap', preload: false });
