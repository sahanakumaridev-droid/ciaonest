"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthGlassInput({
  id,
  label,
  type = "text",
  placeholder,
  name,
  value = "",
  onChange,
  onBlur,
  autoComplete,
  error,
  icon,
  showToggle,
  isToggled,
  onToggle,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-white/80">
        {label}
      </label>
      <div
        className={`relative rounded-xl transition-all duration-300 ${
          focused && !error
            ? "shadow-[0_0_0_3px_rgba(165,28,48,0.2),0_8px_24px_rgba(0,0,0,0.12)]"
            : ""
        }`}
      >
        {icon ? (
          <span
            className={`pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 transition-colors ${
              focused || value ? "text-[#A51C30]" : "text-[#9CA3AF]"
            }`}
          >
            {icon}
          </span>
        ) : null}
        <input
          id={id}
          type={showToggle ? (isToggled ? "text" : type) : type}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border bg-white/95 py-2.5 text-sm text-[#15314A] outline-none backdrop-blur-sm transition-all placeholder:text-[#9CA3AF] ${
            icon ? "pl-11" : "px-4"
          } ${showToggle ? "pr-11" : "pr-4"} ${
            error
              ? "border-red-400"
              : "border-white/30 focus:border-[#A51C30]/60"
          }`}
        />
        {showToggle ? (
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] transition-colors hover:text-[#15314A]"
            tabIndex={-1}
            aria-label={isToggled ? "Hide password" : "Show password"}
          >
            {isToggled ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="text-[0.6875rem] text-red-200" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
