import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "THE AURELIA | Sculpted Waterfront Residences · Marina Heights",
  description:
    "Explore The Aurelia Residences in interactive 3D. Select a floor, inspect architectural floor plans, tour suites in 360°, and reserve a private viewing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0b0a08] text-[#f4efe6] antialiased selection:bg-[#c8a46b]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
