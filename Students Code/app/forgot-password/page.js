import { Suspense } from "react";
import ForgotPasswordContent from "@/components/auth/ForgotPasswordContent";

export const metadata = {
  title: "Forgot password | CiaoNest Student",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0A0F1A] text-white/50 text-sm">
          Loading…
        </div>
      }
    >
      <ForgotPasswordContent />
    </Suspense>
  );
}
