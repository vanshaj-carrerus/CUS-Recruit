import { Inter, JetBrains_Mono, Manrope, Plus_Jakarta_Sans } from "next/font/google";

/** Home page (redesign) typeface. */
export const homeSans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-home-sans",
  display: "swap",
});

export const landingDisplay = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-landing-display",
  display: "swap",
});

export const landingBody = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-landing-body",
  display: "swap",
});

export const landingMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-landing-mono",
  display: "swap",
});

export const landingFontVars = `${landingDisplay.variable} ${landingBody.variable} ${landingMono.variable}`;
