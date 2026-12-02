import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grand Line Tattoo Studio | Tatuajes & Piercing · Nuevo Mundo",
  description:
    "Estudio de tatuajes y perforaciones inspirado en One Piece. Prueba cómo te quedaría un tatuaje con IA, descubre los carteles WANTED en vivo de nuestra tripulación y agenda tu travesía.",
  keywords: [
    "Grand Line Tattoo Studio",
    "One Piece tattoo",
    "estudio de tatuajes anime",
    "probador tatuajes IA",
    "Wanted poster tatuadores",
    "piercing",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=JetBrains+Mono:wght@500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#08080D] text-[#F5F2EB] font-sans antialiased selection:bg-[#9333EA] selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
