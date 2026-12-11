import { Poppins } from "next/font/google";
import LayoutShell from "@/components/LayoutShell";
import "./globals.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import PWAProvider from "@/components/PWAProvider";
import SplashScreenProvider from "@/components/SplashScreenProvider";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://your-domain.com"),

  title: {
    default: "GymHisaab - Gym Management Software",
    template: "%s | GymHisaab",
  },

  description:
    "Manage your gym smarter with GymHisaab. Track members, memberships, payments, renewals and daily gym operations from one simple dashboard.",

  applicationName: "GymHisaab",
  keywords: [
    "GymHisaab",
    "gym management software",
    "gym management system",
    "gym membership management",
    "gym member tracking",
    "gym payment management",
    "fitness business software",
    "gym subscription management",
  ],

  authors: [{ name: "GymHisaab" }],
  creator: "GymHisaab",

  openGraph: {
    type: "website",
    title: "GymHisaab - Gym Management Software",
    description:
      "Simplify gym operations with GymHisaab. Manage members, memberships, payments and renewals in one place.",
    siteName: "GymHisaab",
  },

  twitter: {
    card: "summary_large_image",
    title: "GymHisaab - Gym Management Software",
    description:
      "Manage your gym members, memberships and payments with GymHisaab.",
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: "/32.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className={`${poppins.className} min-h-full`}>
        <PWAProvider>
          <ServiceWorkerRegister />
          <SplashScreenProvider>
            <LayoutShell>{children}</LayoutShell>
          </SplashScreenProvider>
        </PWAProvider>
      </body>
    </html>
  );
}
