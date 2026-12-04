import { Suspense } from "react";
import ResetPasswordContent from "@/components/auth/ResetPasswordContent";

export const metadata = {
  title: "Reset password | CiaoNest Student",
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0A0F1A] text-white/50 text-sm">
          Loading…
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
