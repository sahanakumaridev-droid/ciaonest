import { Suspense } from "react";
import GoogleCallbackContent from "@/components/auth/GoogleCallbackContent";

export const metadata = {
  title: "Google Sign-In | CiaoNest",
  robots: { index: false, follow: false },
};

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#050d18] via-[#0c2540] to-[#1a5588] text-sm text-white/50">
          Completing sign-in…
        </div>
      }
    >
      <GoogleCallbackContent />
    </Suspense>
  );
}
