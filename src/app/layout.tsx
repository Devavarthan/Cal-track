import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "KaloriQ — AI Indian Calorie Tracker",
    template: "%s | KaloriQ",
  },
  description:
    "Track your calories the smart way. Snap a photo of your Indian meal, let AI identify the food, estimate calories, and track your daily intake instantly.",
  keywords: [
    "calorie tracker",
    "Indian food",
    "AI food recognition",
    "calorie counter",
    "diet tracker",
    "Indian diet",
    "food diary",
    "nutrition tracker",
    "KaloriQ",
  ],
  authors: [{ name: "KaloriQ" }],
  creator: "KaloriQ",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: "KaloriQ — AI Indian Calorie Tracker",
    description:
      "Take a photo of your Indian food and let AI calculate the calories instantly.",
    siteName: "KaloriQ",
  },
  twitter: {
    card: "summary_large_image",
    title: "KaloriQ — AI Indian Calorie Tracker",
    description: "AI-powered calorie tracking, built for Indian food.",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KaloriQ",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5a500" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delay={300}>
            {children}
            <Toaster
              position="top-center"
              richColors
              closeButton
              toastOptions={{
                classNames: {
                  toast: "font-sans",
                },
              }}
            />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
