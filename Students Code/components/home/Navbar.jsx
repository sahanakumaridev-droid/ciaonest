"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Home,
  Building2,
  Sparkles,
  Info,
  Mail,
  LogIn,
  UserPlus,
  House,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import NavbarUserMenu from "@/components/dashboard/NavbarUserMenu";
import { LANDLORD_REGISTER_URL } from "@/lib/company";

const navLinks = [
  { label: "Home", href: "/", icon: Home, match: (path, hash) => path === "/" && !hash },
  {
    label: "Listings",
    href: "/properties",
    icon: Building2,
    match: (path) =>
      path === "/properties"
      || path.startsWith("/properties/")
      || path.startsWith("/property/"),
  },
  {
    label: "How it Works",
    href: "/how-it-works",
    icon: Sparkles,
    match: (path) => path === "/how-it-works",
  },
  {
    label: "About",
    href: "/about",
    icon: Info,
    match: (path) => path === "/about",
  },
  {
    label: "Contact",
    href: "/contact",
    icon: Mail,
    match: (path) => path === "/contact",
  },
];

function resolveActiveLink(pathname, hash) {
  if (pathname === "/contact") return "Contact";
  if (
    pathname === "/properties"
    || pathname.startsWith("/properties/")
    || pathname.startsWith("/property/")
  ) return "Listings";
  if (pathname === "/how-it-works") return "How it Works";
  if (pathname === "/about") return "About";
  if (pathname === "/") return "Home";
  return "Home";
}

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("Home");
  const [hoveredLink, setHoveredLink] = useState(null);
  const { openAuth, isAuthenticated, isHydrated } = useAuth();

  const syncActiveFromRoute = useCallback(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    setActiveLink(resolveActiveLink(pathname, hash));
  }, [pathname]);

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 80);
  }, []);

  useEffect(() => {
    syncActiveFromRoute();
    window.addEventListener("hashchange", syncActiveFromRoute);
    return () => window.removeEventListener("hashchange", syncActiveFromRoute);
  }, [syncActiveFromRoute]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavClick = (label) => {
    setActiveLink(label);
    setMobileOpen(false);
  };

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="site-chrome-nav"
      >
        <div
          className={`transition-all duration-700 ease-out ${scrolled ? "h-0" : "h-4 lg:h-5"
            }`}
        />

        <div
          className={`transition-all duration-700 ease-out ${scrolled ? "px-0" : "px-4 sm:px-6 lg:px-8"
            }`}
        >
          <nav
            className={`
              mx-auto transition-all duration-700 ease-out
              ${scrolled ? "max-w-none rounded-none" : "max-w-[1320px] rounded-full"}
              ${scrolled
                ? "bg-[#15314A]/92 backdrop-blur-md"
                : "bg-[#15314A]/45 backdrop-blur-2xl"
              }
              shadow-[0_8px_32px_rgba(0,0,0,0.3)]
            `}
          >
            <div className="flex items-center gap-3 px-4 sm:px-7 lg:px-8 xl:px-10 h-16 lg:h-[68px] max-[380px]:px-3 min-w-0">
              <Link
                href="/"
                className="flex items-center gap-2.5 group shrink-0 min-w-0"
                onClick={() => setActiveLink("Home")}
              >
                <div className="w-9 h-9 rounded-xl p-1 bg-white group-hover:shadow-[0_0_20px_rgba(165,28,48,0.4)] transition-shadow duration-300">
                  <img
                    src="/icon.png"
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex items-baseline font-heading">
                  <span className="text-[20px] font-bold text-white tracking-tight">
                    Ciao
                  </span>
                  <span className="text-[20px] font-bold tracking-tight gradient-text">
                    Nest
                  </span>
                </div>
              </Link>

              <div className="hidden md:flex flex-1 items-center justify-center gap-0.5 min-w-0 px-1 lg:px-2">
                {navLinks.map((link) => {
                  const isActive = activeLink === link.label;
                  const isHovered = hoveredLink === link.label;

                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => handleNavClick(link.label)}
                      onMouseEnter={() => setHoveredLink(link.label)}
                      onMouseLeave={() => setHoveredLink(null)}
                      className={`
                        relative inline-flex items-center px-2 xl:px-2.5 py-2.5 min-h-[44px] text-[12px] xl:text-[13px] font-medium tracking-wide rounded-lg whitespace-nowrap
                        transition-colors duration-300 ease-out
                        ${isActive
                          ? "text-white"
                          : "text-white/50 hover:text-white/85"
                        }
                      `}
                    >
                      {(isHovered || isActive) && (
                        <motion.div
                          layoutId="nav-pill"
                          className={`absolute inset-0 rounded-lg ${isActive ? "bg-white/[0.1]" : "bg-white/[0.05]"
                            }`}
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                        />
                      )}

                      {isActive && (
                        <motion.div
                          layoutId="nav-indicator"
                          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#C93A4E]"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                        />
                      )}

                      <span className="relative z-10">{link.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="hidden md:flex items-center gap-1.5 xl:gap-2 shrink-0 ml-auto">
                {isHydrated && isAuthenticated ? (
                  <>
                    <a
                      href={LANDLORD_REGISTER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 xl:gap-2 h-9 rounded-full border border-white/40 px-2.5 xl:px-3.5 text-[12px] xl:text-[13px] font-medium text-white whitespace-nowrap transition-transform duration-160 hover:bg-white/[0.08] active:scale-[0.97]"
                      title="List your property"
                    >
                      <House className="w-[14px] h-[14px] shrink-0" />
                      <span className="hidden xl:inline">List Your Property</span>
                      <span className="xl:hidden">List property</span>
                    </a>
                    <NavbarUserMenu />
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => openAuth("signin")}
                      className="group relative flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-white/60 rounded-lg whitespace-nowrap overflow-hidden transition-all duration-300 hover:text-white/90 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <LogIn className="w-[14px] h-[14px] shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5" />
                      <span>Login</span>
                    </button>
                    <button
                      onClick={() => openAuth("signup")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C93A4E] to-[#E24B61] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap cursor-pointer shadow-[0_8px_20px_rgba(201,58,78,0.35)] transition-transform duration-160 hover:brightness-110 active:scale-[0.97]"
                    >
                      <UserPlus className="w-[14px] h-[14px] shrink-0" />
                      Register
                    </button>
                    <a
                      href={LANDLORD_REGISTER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 xl:gap-2 h-9 rounded-full border border-white/40 px-2.5 xl:px-3.5 text-[12px] xl:text-[13px] font-medium text-white whitespace-nowrap transition-transform duration-160 hover:bg-white/[0.08] active:scale-[0.97]"
                      title="List your property"
                    >
                      <House className="w-[14px] h-[14px] shrink-0" />
                      <span className="hidden xl:inline">List Your Property</span>
                      <span className="xl:hidden">List property</span>
                    </a>
                  </>
                )}
              </div>

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden relative w-11 h-11 shrink-0 ml-auto rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.06] transition-all duration-300"
                aria-label="Toggle menu"
              >
                <AnimatePresence mode="wait">
                  {mobileOpen ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <X className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="w-5 h-5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 site-chrome-nav-overlay md:hidden"
          >
            <div
              className="absolute inset-0 bg-[#0A0F1A]/70 backdrop-blur-md"
              onClick={() => setMobileOpen(false)}
            />

            <motion.div
              initial={{ x: "100%", opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.5 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm"
            >
              <div className="h-full bg-[#15314A]/95 backdrop-blur-xl shadow-[-8px_0_32px_rgba(0,0,0,0.4)]">
                <div className="p-6 pt-24">
                  <div className="flex flex-col gap-1">
                    {navLinks.map((link, i) => {
                      const Icon = link.icon;
                      const isActive = activeLink === link.label;

                      return (
                        <motion.div
                          key={link.label}
                          initial={{ opacity: 0, x: 30 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: 0.1 + i * 0.06,
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <Link
                            href={link.href}
                            onClick={() => handleNavClick(link.label)}
                            className={`
                              flex items-center gap-4 px-4 py-4 min-h-[52px] rounded-xl transition-all duration-300
                              ${isActive
                                ? "bg-white/[0.08] text-white"
                                : "text-white/50 hover:text-white hover:bg-white/[0.04]"
                              }
                            `}
                          >
                            <div
                              className={`
                                w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-300
                                ${isActive
                                  ? "bg-[#A51C30]/20 text-[#C93A4E]"
                                  : "bg-white/[0.04] text-white/30"
                                }
                              `}
                            >
                              <Icon className="w-[18px] h-[18px]" />
                            </div>
                            <span className="text-[15px] font-medium">
                              {link.label}
                            </span>
                            {isActive && (
                              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#A51C30]" />
                            )}
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="mt-8 mb-6 h-px bg-white/[0.06]" />

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                    className="flex flex-col gap-3"
                  >
                    {isHydrated && isAuthenticated ? (
                      <>
                        <Link
                          href="/dashboard"
                          onClick={() => setMobileOpen(false)}
                          className="btn-primary w-full py-3.5 text-[14px] justify-center"
                        >
                          <span className="btn-shimmer" />
                          <span className="relative z-10">My Dashboard</span>
                        </Link>
                        <Link
                          href="/dashboard/saved"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-center gap-2 px-5 py-3.5 text-[14px] font-medium text-white/70 rounded-xl border border-white/10 hover:bg-white/[0.04]"
                        >
                          Saved listings
                        </Link>
                        <a
                          href={LANDLORD_REGISTER_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-center gap-2 px-5 py-3.5 text-[14px] font-medium text-white/60 rounded-xl hover:bg-white/[0.04] hover:text-white transition-all duration-300"
                        >
                          <House className="w-4 h-4" />
                          List Your Property
                        </a>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setMobileOpen(false);
                            openAuth("signin");
                          }}
                          className="flex items-center justify-center gap-2.5 px-5 py-3.5 text-[14px] font-medium text-white/60 rounded-xl hover:bg-white/[0.04] hover:text-white transition-all duration-300 cursor-pointer"
                        >
                          <LogIn className="w-4 h-4" />
                          Login
                        </button>
                        <button
                          onClick={() => {
                            setMobileOpen(false);
                            openAuth("signup");
                          }}
                          className="btn-primary w-full py-3.5 text-[14px] cursor-pointer"
                        >
                          <span className="btn-shimmer" />
                          <UserPlus className="w-4 h-4 relative z-10" />
                          <span className="relative z-10">Register</span>
                        </button>
                        <a
                          href={LANDLORD_REGISTER_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-center gap-2.5 px-5 py-3.5 text-[14px] font-medium text-white/60 rounded-xl hover:bg-white/[0.04] hover:text-white transition-all duration-300"
                        >
                          <House className="w-4 h-4" />
                          List Your Property
                        </a>
                      </>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                    className="mt-10 pt-6 border-t border-white/[0.06]"
                  >
                    <p className="text-white/25 text-xs text-center">
                      Pakistan&apos;s Most Trusted Student
                      <br />
                      Accommodation Platform
                    </p>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
