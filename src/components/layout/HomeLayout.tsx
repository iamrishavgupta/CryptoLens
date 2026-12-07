"use client";

import React, { useState } from "react";
import { Header } from "./Header";
import Sidebar from "./Sidebar";
import { Footer } from "./Footer";
import { PageTransition } from "@/components/motion/PageTransition";

interface HomeLayoutProps {
  children: React.ReactNode;
}

export default function HomeLayout({ children }: HomeLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header
        variant="full"
        isMobileMenuOpen={sidebarOpen}
        setIsMobileMenuOpen={setSidebarOpen}
      />
      <div className="flex-1">
        <div className="w-full flex">
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          <main className="min-w-0 flex-1 overflow-x-hidden px-3 py-3 sm:p-5">
            <div className="mx-auto w-full max-w-[1400px]">
              <PageTransition>{children}</PageTransition>
            </div>
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
