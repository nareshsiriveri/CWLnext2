import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import SideNav from "@/components/shell/SideNav";
import Topbar from "@/components/shell/Topbar";
import { QueryProvider } from "@/components/providers/QueryProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CWLnext — Credit Watchlist",
  description: "Internal Credit Watchlist workflow application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <QueryProvider>
          <div className="shell">
            <SideNav />
            <main className="main">
              <Topbar />
              <div className="page">{children}</div>
            </main>
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}
