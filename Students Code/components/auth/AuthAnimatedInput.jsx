"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthAnimatedInput({
  icon,
  type = "text",
  placeholder,
  name,
  value = "",
  onChange,
  onBlur,
  showToggle,
  onToggle,
  isToggled,
  autoComplete,
  error,
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = String(value ?? "").length > 0;

  return (
    <div className="space-y-1">
      <div className="relative group">
        <div
          className={`absolute -inset-[2px] rounded-xl transition-all duration-300 ${
            focused || error
              ? "bg-gradient-to-r from-[#A51C30]/30 via-[#C93A4E]/20 to-[#A51C30]/30 opacity-100"
              : "opacity-0"
          }`}
        />
        <div className="relative flex items-center">
          <div
            className={`absolute left-3.5 transition-colors duration-300 ${
              focused || hasValue || error
                ? error
                  ? "text-red-400"
                  : "text-[#A51C30]"
                : "text-white/25"
            }`}
          >
            {icon}
          </div>
          <input
            type={showToggle ? (isToggled ? "text" : type) : type}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            onFocus={() => setFocused(true)}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            className={`w-full pl-11 pr-11 py-3.5 bg-white/[0.04] border rounded-xl text-white text-[14px] placeholder:text-white/20 outline-none transition-all duration-300 focus:bg-white/[0.06] ${
              error
                ? "border-red-500/50"
                : "border-white/[0.08] focus:border-[#A51C30]/40"
            }`}
          />
          {showToggle ? (
            <button
              type="button"
              onClick={onToggle}
              className="absolute right-3.5 text-white/25 hover:text-white/50 transition-colors duration-200"
              tabIndex={-1}
            >
              {isToggled ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          ) : null}
        </div>
      </div>
      {error ? (
        <p className="text-[11px] text-red-400 pl-1" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
