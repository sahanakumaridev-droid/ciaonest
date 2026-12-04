"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function FormInput({
  id,
  name,
  type = "text",
  icon: Icon,
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  error,
  showError,
  isValid,
  multiline = false,
  rows = 5,
  readOnly = false,
  className,
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = String(value ?? "").length > 0;
  const inputOnChange = onChange ?? (readOnly ? () => {} : undefined);

  const inputClass = cn(
    "relative w-full rounded-xl border bg-[#FAFBFC] text-sm text-[#15314A]",
    "placeholder:text-[#9CA3AF] outline-none transition-all duration-300",
    "focus:bg-white px-4",
    Icon && "pl-11",
    isValid && "pr-11",
    multiline ? "py-3.5 resize-y min-h-[140px]" : "py-3.5",
    showError
      ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/12"
      : "border-[#15314A]/12 focus:border-[#A51C30]/45 focus:ring-2 focus:ring-[#A51C30]/10",
    className
  );

  const handleBlur = (e) => {
    setFocused(false);
    onBlur?.(e);
  };

  return (
    <div className="relative group">
      <div
        className={cn(
          "absolute -inset-[2px] rounded-[14px] transition-all duration-300 pointer-events-none",
          focused && !showError
            ? "opacity-100 bg-gradient-to-r from-[#A51C30]/20 via-[#C93A4E]/10 to-[#A51C30]/20"
            : "opacity-0",
          showError && "opacity-0"
        )}
      />

      <div className="relative">
        {Icon && (
          <Icon
            className={cn(
              "absolute left-3.5 z-10 w-4 h-4 transition-colors duration-300",
              multiline ? "top-3.5" : "top-1/2 -translate-y-1/2",
              showError
                ? "text-red-400"
                : focused || hasValue
                  ? "text-[#A51C30]"
                  : "text-[#9CA3AF]"
            )}
          />
        )}

        {multiline ? (
          <textarea
            id={id}
            name={name}
            rows={rows}
            value={value}
            onChange={inputOnChange}
            readOnly={readOnly}
            onFocus={() => setFocused(true)}
            onBlur={handleBlur}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={showError}
            aria-describedby={showError ? `${id}-error` : undefined}
            className={inputClass}
          />
        ) : (
          <input
            id={id}
            name={name}
            type={type}
            value={value}
            onChange={inputOnChange}
            readOnly={readOnly}
            onFocus={() => setFocused(true)}
            onBlur={handleBlur}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={showError}
            aria-describedby={showError ? `${id}-error` : undefined}
            className={inputClass}
          />
        )}

        {isValid && (
          <CheckCircle2
            className={cn(
              "absolute right-3.5 w-4 h-4 text-emerald-500 z-10",
              multiline ? "top-3.5" : "top-1/2 -translate-y-1/2"
            )}
            aria-hidden
          />
        )}
      </div>
    </div>
  );
}
