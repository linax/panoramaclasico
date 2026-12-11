import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Panorama Clásico | Conciertos de cámara en Valdivia",
    template: "%s | Panorama Clásico",
  },
  description:
    "Los conciertos de música clásica y de cámara de la semana en Valdivia, explicados en simple, y un correo semanal para no perderte ninguno.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
