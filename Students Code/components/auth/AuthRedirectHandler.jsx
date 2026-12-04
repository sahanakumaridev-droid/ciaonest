"use client";

import { useEffect, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  getSafeRedirectPath,
  getRedirectParam,
  buildAuthPageUrl,
} from "@/lib/auth/redirect";

/**
 * Handles ?redirect_url= / ?redirect= after login and legacy ?auth= query on home.
 */
export default function AuthRedirectHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isHydrated } = useAuth();
  const openedRef = useRef(false);

  const redirectParam = getRedirectParam(searchParams);
  const authParam = searchParams.get("auth");

  useEffect(() => {
    if (!isHydrated) return;

    if (isAuthenticated && redirectParam) {
      const target = getSafeRedirectPath(redirectParam);
      router.replace(target);
      return;
    }

    const shouldOpenAuth =
      redirectParam || authParam === "signin" || authParam === "signup";

    if (!isAuthenticated && shouldOpenAuth && !openedRef.current) {
      openedRef.current = true;
      const page = authParam === "signup" ? "signup" : "login";
      const returnPath = redirectParam || pathname;
      router.replace(buildAuthPageUrl(page, returnPath));
    }
  }, [
    isHydrated,
    isAuthenticated,
    redirectParam,
    authParam,
    router,
    pathname,
  ]);

  return null;
}
