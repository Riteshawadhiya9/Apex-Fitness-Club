import type { Metadata } from "next";
import { Cinzel, Plus_Jakarta_Sans, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { LuxuryCursor } from "@/components/ui/LuxuryCursor";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/context/AuthContext";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-source-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Apex Fitness Club — Private Strength & Recovery",
  description:
    "Ultra-luxury private fitness and recovery sanctuary with monolithic architecture, bespoke equipment, and elite coaching.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${plusJakartaSans.variable} ${sourceCodePro.variable} dark`}
    >
      <body className="bg-obsidian-black text-crisp-white font-body antialiased min-h-screen flex flex-col selection:bg-champagne-gold selection:text-obsidian-black">
        <AuthProvider>
          <SmoothScrollProvider>
            <LuxuryCursor />
            <Navbar />
            <div className="flex-1 flex flex-col">{children}</div>
            <Footer />
          </SmoothScrollProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
