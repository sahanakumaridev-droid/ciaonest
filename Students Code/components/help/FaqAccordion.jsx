"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqItem({ question, answer, isOpen, onToggle }) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-colors duration-200 overflow-hidden",
        isOpen
          ? "border-[#A51C30]/30 bg-white shadow-sm"
          : "border-[#15314A]/10 bg-white hover:border-[#15314A]/20"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-4 px-4 sm:px-5 py-4 text-left"
        aria-expanded={isOpen}
      >
        <span className="text-sm sm:text-[15px] font-semibold text-[#15314A] leading-snug pr-2">
          {question}
        </span>
        <span
          className={cn(
            "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200",
            isOpen
              ? "bg-[#A51C30]/10 text-[#A51C30]"
              : "bg-[#15314A]/5 text-[#6B7280]"
          )}
        >
          <ChevronDown
            className={cn(
              "w-4 h-4 transition-transform duration-300",
              isOpen && "rotate-180"
            )}
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="px-4 sm:px-5 pb-4 pt-0">
              <p className="text-sm text-[#6B7280] leading-relaxed border-t border-[#15314A]/8 pt-3">
                {answer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqAccordion({ items, categoryId }) {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const id = `${categoryId}-${index}`;
        return (
          <FaqItem
            key={id}
            question={item.question}
            answer={item.answer}
            isOpen={openId === id}
            onToggle={() => setOpenId(openId === id ? null : id)}
          />
        );
      })}
    </div>
  );
}
