"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "@/context/AuthContext";
import HashScroll from "@/components/layout/HashScroll";
import AuthRedirectHandler from "@/components/auth/AuthRedirectHandler";

const Navbar = dynamic(() => import("@/components/home/Navbar"), { ssr: false });
const Footer = dynamic(() => import("@/components/home/Footer"), { ssr: false });
const BackToTop = dynamic(() => import("@/components/home/BackToTop"), {
  ssr: false,
});
const SiteChatbot = dynamic(() => import("@/components/chat/SiteChatbot"), {
  ssr: false,
});
const AuthModal = dynamic(() => import("@/components/home/AuthModal"), {
  ssr: false,
});

function AuthModalWrapper() {
  const { isAuthOpen, authView, closeAuth } = useAuth();
  return (
    <AuthModal
      isOpen={isAuthOpen}
      onClose={closeAuth}
      initialView={authView}
    />
  );
}

export default function SiteLayout({
  children,
  hideFooter = false,
  hideBackToTop = false,
  hideNavbar = false,
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Suspense fallback={null}>
        <AuthRedirectHandler />
      </Suspense>
      <HashScroll />
      {!hideNavbar && <Navbar />}
      <main className="flex-1 flex flex-col min-w-0 overflow-x-clip overflow-y-visible">{children}</main>
      {!hideFooter && <Footer />}
      {!hideBackToTop && <BackToTop />}
      <SiteChatbot />
      <AuthModalWrapper />
    </div>
  );
}
