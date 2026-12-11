import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tareas",
  description: "Una lista de tareas que puedes manejar platicando con un agente",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
