import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";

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
