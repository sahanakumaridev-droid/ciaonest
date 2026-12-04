"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Lock, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { studentSignInSchema } from "@/lib/validation/auth.schema";
import { getSafeRedirectPath, getRedirectParam } from "@/lib/auth/redirect";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import AuthAnimatedInput from "@/components/auth/AuthAnimatedInput";

/**
 * @param {{ onSwitch: () => void, onClose?: () => void, redirectTo?: string }} props
 */
export default function SignInForm({ onSwitch, onClose, redirectTo }) {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const redirect = redirectTo ?? getRedirectParam(searchParams);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentSignInSchema),
    defaultValues: {
      emailOrPhone: process.env.NODE_ENV === "development" ? "student@ciaonest.com" : "",
      password: process.env.NODE_ENV === "development" ? "123456" : "",
      rememberMe: false,
    },
    mode: "onChange",
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ emailOrPhone, password }) => {
      const result = await login({ emailOrPhone, password });
      if (result.success) {
        onClose?.();
        router.push(getSafeRedirectPath(redirect));
      } else {
        toast.error(result.message ?? "Sign in failed");
      }
    }),
    500,
  );

  const forgotHref = redirect
    ? `/forgot-password?redirect_url=${encodeURIComponent(getSafeRedirectPath(redirect))}`
    : "/forgot-password";

  return (
    <motion.div
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -40, opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      <div className="text-center mb-2">
        <h3 className="text-xl sm:text-2xl font-bold text-white">Welcome Back</h3>
        <p className="text-white/35 text-sm mt-1">Sign in to your CiaoNest account</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          <Controller
            name="emailOrPhone"
            control={control}
            render={({ field }) => (
              <AuthAnimatedInput
                icon={<User className="w-4 h-4" />}
                type="text"
                placeholder="Email or phone number"
                autoComplete="username"
                error={errors.emailOrPhone?.message}
                {...field}
              />
            )}
          />
        </motion.div>

        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <AuthAnimatedInput
                icon={<Lock className="w-4 h-4" />}
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                showToggle
                isToggled={showPassword}
                onToggle={() => setShowPassword((v) => !v)}
                error={errors.password?.message}
                {...field}
              />
            )}
          />
        </motion.div>

        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex items-center justify-between"
        >
          <Controller
            name="rememberMe"
            control={control}
            render={({ field }) => (
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-white/20 accent-[#A51C30]"
                />
                <span className="text-xs text-white/40">Remember me</span>
              </label>
            )}
          />
          <Link
            href={forgotHref}
            onClick={() => onClose?.()}
            className="text-[13px] text-[#C93A4E]/90 hover:text-[#E85D75] transition-colors hover:underline"
          >
            Forgot password?
          </Link>
        </motion.div>

        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3.5 text-[14px] relative disabled:opacity-60"
          >
            <span className="btn-shimmer" />
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin relative z-10" />
            ) : (
              <>
                <span className="relative z-10">Sign In</span>
                <ArrowRight className="w-4 h-4 relative z-10" />
              </>
            )}
          </button>
        </motion.div>
      </form>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-center text-[13px] text-white/30"
      >
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="text-[#C93A4E] hover:text-[#E85D75] font-semibold transition-colors duration-200"
        >
          Sign Up
        </button>
      </motion.p>
    </motion.div>
  );
}
