"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { setTokens } from "@/lib/api/auth.storage";
import { getSafeRedirectPath, getRedirectParam } from "@/lib/auth/redirect";

export default function GoogleCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Completing Google sign-in…");

  useEffect(() => {
    let cancelled = false;

    async function complete() {
      const queryError = searchParams.get("error");
      if (queryError) {
        toast.error(queryError);
        router.replace("/login");
        return;
      }

      const hash = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
      const hashParams = new URLSearchParams(hash);
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");
      const redirectFromHash = hashParams.get("redirect_url");
      const redirectFromQuery = getRedirectParam(searchParams);
      const redirectTo = getSafeRedirectPath(redirectFromHash ?? redirectFromQuery);

      if (!accessToken || !refreshToken) {
        toast.error("Google sign-in failed. Please try again.");
        router.replace("/login");
        return;
      }

      try {
        setTokens(accessToken, refreshToken);
        window.history.replaceState(null, "", window.location.pathname);
        if (cancelled) return;
        window.location.assign(redirectTo);
      } catch {
        if (cancelled) return;
        setMessage("Sign-in failed. Redirecting…");
        toast.error("Could not complete Google sign-in. Please try again.");
        router.replace("/login");
      }
    }

    complete();
    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#050d18] via-[#0c2540] to-[#1a5588] px-4">
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#15314A]/60 px-5 py-4 text-sm text-white/80">
        <Loader2 className="h-5 w-5 animate-spin text-[#C93A4E]" />
        <span>{message}</span>
      </div>
    </div>
  );
}
