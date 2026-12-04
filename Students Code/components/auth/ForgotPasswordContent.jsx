"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail } from "lucide-react";
import { toast } from "sonner";
import authService from "@/lib/api/services/auth.service";
import { forgotPasswordSchema } from "@/lib/validation/auth.schema";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import ErrorTraits from "@/lib/traits/error.traits";
import AuthStandaloneShell from "@/components/auth/AuthStandaloneShell";
import AuthAnimatedInput from "@/components/auth/AuthAnimatedInput";
import { appendRedirectParam, getRedirectParam } from "@/lib/auth/redirect";

export default function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const redirect = getRedirectParam(searchParams);
  const [sent, setSent] = useState(false);

  const backHref = redirect ? appendRedirectParam("/login", redirect) : "/login";

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onChange",
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ email }) => {
      try {
        await authService.forgotPassword({ email, role: "STUDENT" });
        setSent(true);
        toast.success("Check your email", {
          description:
            "If this email is registered, you will receive reset instructions.",
        });
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  return (
    <AuthStandaloneShell
      title="Forgot password?"
      subtitle="Enter your student account email and we'll send reset instructions."
      backHref={backHref}
      backLabel="Back to sign in"
    >
      {sent ? (
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#A51C30]/15 flex items-center justify-center mx-auto">
            <Mail className="w-6 h-6 text-[#C93A4E]" />
          </div>
          <p className="text-sm text-white/70">
            If an account exists for that email, reset instructions have been sent.
          </p>
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#C93A4E] hover:text-[#E85D75]"
          >
            Return to sign in
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <AuthAnimatedInput
                icon={<Mail className="w-4 h-4" />}
                type="email"
                placeholder="student@ciaonest.com"
                autoComplete="email"
                error={errors.email?.message}
                {...field}
              />
            )}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3.5 text-[14px] disabled:opacity-60"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Send reset link</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthStandaloneShell>
  );
}
