import type { Metadata, Viewport } from "next";
import { Montserrat, Roboto_Mono } from "next/font/google";
import { Toaster } from "sonner";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["300", "400", "500"] });
const robotoMono = Roboto_Mono({ variable: "--font-roboto-mono", subsets: ["latin"], weight: ["400"] });

export const metadata: Metadata = {
  title: { default: "Alisio · Qué hacer en Tenerife", template: "%s · Alisio" },
  description: "Conciertos, teatro, cine, arte y deporte en Tenerife, directamente de quienes los organizan.",
};

export const viewport: Viewport = { colorScheme: "light dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${montserrat.variable} ${robotoMono.variable}`} data-scroll-behavior="smooth">
      <body>
        <AuthProvider>
          <Header />
          {children}
          <Footer />
          <Toaster theme="system" position="bottom-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
