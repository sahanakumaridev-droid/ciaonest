import { Suspense } from "react";
import LoginPageContent from "@/components/auth/LoginPageContent";

export const metadata = {
  title: "Login | CiaoNest",
  description: "Sign in to your CiaoNest student account.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#050d18] via-[#0c2540] to-[#1a5588] text-sm text-white/50">
          Loading…
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
