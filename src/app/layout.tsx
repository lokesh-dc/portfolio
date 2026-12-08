import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lokesh Choudhary | Portfolio",
  description: "Hey, I’m Lokesh. Senior Software Engineer, product builder, and a curious mind. Explore my work across thoughtful interfaces, everyday tools, and AI.",
};

import { ChatProvider } from "@/context/ChatContext";
import GlobalSidebar from "@/components/GlobalSidebar";
import CommandPalette from "@/components/CommandPalette";
import Header from "@/components/Header";

import { ThemeProvider } from "@/components/ThemeProvider";
import MobileNav from "@/components/MobileNav";
import Footer from "@/components/Footer";
import LayoutWrapper from "@/components/LayoutWrapper";
import ScrollToTop from "@/components/ScrollToTop";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="antialiased"
      suppressHydrationWarning
    >
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <ScrollToTop />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ChatProvider>
            <Header />
            <LayoutWrapper>
              <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col">
                {children}
              </main>
              <Footer />
            </LayoutWrapper>
            <MobileNav />
            <GlobalSidebar />
            <CommandPalette />
          </ChatProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
