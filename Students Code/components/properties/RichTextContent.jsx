"use client";

import { useEffect, useState } from "react";
import { isRichTextHtml, plainTextFromHtml, sanitizeRichTextHtml } from "@/lib/html/richText";

/**
 * Renders plain text or sanitized rich-text HTML from landlord listings.
 *
 * @param {{ content?: string, className?: string }} props
 */
export default function RichTextContent({ content = "", className = "" }) {
  const [html, setHtml] = useState("");

  useEffect(() => {
    if (!content?.trim()) {
      setHtml("");
      return;
    }
    if (!isRichTextHtml(content)) {
      setHtml("");
      return;
    }
    setHtml(sanitizeRichTextHtml(content));
  }, [content]);

  if (!content?.trim()) return null;

  if (!isRichTextHtml(content)) {
    return (
      <p className={`text-sm text-[#6B7280] leading-relaxed whitespace-pre-line ${className}`}>
        {content}
      </p>
    );
  }

  if (!html) {
    const fallback = plainTextFromHtml(content);
    if (!fallback) return null;
    return (
      <p className={`text-sm text-[#6B7280] leading-relaxed whitespace-pre-line ${className}`}>
        {fallback}
      </p>
    );
  }

  return (
    <div
      className={`property-rich-text text-sm text-[#6B7280] leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
