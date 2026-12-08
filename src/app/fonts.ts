import { Fraunces, Inter } from "next/font/google";

// The single place where a font can be swapped. To change the display face,
// change the import and the call below; keep variable "--font-display-face".

export const fontSans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const fontDisplay = Fraunces({
  subsets: ["latin"],
  style: ["normal"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-display-face",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

/** Put on <html>. */
export const fontVariables = `${fontSans.variable} ${fontDisplay.variable}`;
