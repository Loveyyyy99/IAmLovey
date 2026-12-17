import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lovepreet Bhatia · Lovey",
  description:
    "Lovepreet Bhatia (Lovey), final-year Computer Science at Thapar Institute. A deep-sea dive through education, projects and skills.",
};

export const viewport: Viewport = {
  themeColor: "#0b0e1d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
