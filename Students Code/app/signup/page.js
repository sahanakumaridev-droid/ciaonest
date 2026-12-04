import { Suspense } from "react";
import SignupPageContent from "@/components/auth/SignupPageContent";

export const metadata = {
  title: "Register | CiaoNest",
  description: "Create your CiaoNest student account.",
};

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#050d18] via-[#0c2540] to-[#1a5588] text-sm text-white/50">
          Loading…
        </div>
      }
    >
      <SignupPageContent />
    </Suspense>
  );
}
