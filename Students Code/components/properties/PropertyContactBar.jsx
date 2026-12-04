"use client";

import { MessageCircle, Phone, Mail, CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useTrackLead } from "@/hooks/useTrackLead";

function WhatsAppIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function normalizeWhatsAppPhone(phone) {
  if (!phone) return null;
  const digits = String(phone).replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("92")) return digits;
  if (digits.startsWith("0")) return `92${digits.slice(1)}`;
  return digits;
}

function buildPropertyShareUrl(propertySlug) {
  if (typeof window === "undefined") return "";
  if (propertySlug) {
    return `${window.location.origin}/properties/${propertySlug}`;
  }
  return window.location.href.split("?")[0];
}

function buildWhatsAppInterestMessage(propertySlug) {
  const link = buildPropertyShareUrl(propertySlug);
  return [
    "Hi! I found your listing on CiaoNest and I'm interested in this property.",
    "Is it still available? If so, I'd love to know more about it. Thank you!",
    link,
  ].join(" ");
}

/**
 * @param {{
 *   propertyId: number|string,
 *   propertySlug?: string | null,
 *   landlordPhone?: string | null,
 *   landlordEmail?: string | null,
 *   onInquiry?: () => void,
 *   onMessage?: () => void,
 *   inquiryLabel?: string,
 *   messageLabel?: string,
 *   layout?: 'stacked' | 'row',
 * }} props
 */
export default function PropertyContactBar({
  propertyId,
  propertySlug,
  landlordPhone,
  landlordEmail,
  onInquiry,
  onMessage,
  inquiryLabel = "Book Now",
  messageLabel = "Let's chat with landlord",
  layout = "stacked",
}) {
  const { isAuthenticated, openAuth } = useAuth();
  const { trackLead } = useTrackLead();
  const waPhone = normalizeWhatsAppPhone(landlordPhone);
  const isStacked = layout === "stacked";

  const requireAuth = (action) => {
    if (!isAuthenticated) {
      openAuth("signin");
      return false;
    }
    return action();
  };

  const handleWhatsApp = () => {
    requireAuth(() => {
      trackLead({ propertyId, channel: "WHATSAPP" });
      if (waPhone) {
        const text = encodeURIComponent(buildWhatsAppInterestMessage(propertySlug));
        window.open(`https://wa.me/${waPhone}?text=${text}`, "_blank", "noopener,noreferrer");
      } else {
        toast.error("Landlord WhatsApp number is not available.");
      }
    });
  };

  const handlePhone = () => {
    requireAuth(() => {
      trackLead({ propertyId, channel: "PHONE" });
      if (landlordPhone) {
        window.location.href = `tel:${landlordPhone.replace(/\s/g, "")}`;
      }
    });
  };

  const handleEmail = () => {
    requireAuth(() => {
      if (landlordEmail) {
        window.location.href = `mailto:${landlordEmail}`;
      } else {
        toast.error("Landlord email is not available.");
      }
    });
  };

  const buttonClass = (variant) => {
    const base =
      "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold";
    const width = isStacked ? "w-full" : "";
    if (variant === "primary") {
      return `${base} ${width} bg-[#A51C30] text-white hover:bg-[#8B1728]`;
    }
    if (variant === "whatsapp") {
      return `${base} ${width} bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50`;
    }
    return `${base} ${width} border border-[#15314A]/12 text-[#15314A] hover:border-[#A51C30]/30`;
  };

  return (
    <div className={`flex gap-2 pt-2 ${isStacked ? "flex-col" : "flex-wrap"}`}>
      {onInquiry && (
        <button
          type="button"
          onClick={() => requireAuth(onInquiry)}
          className={buttonClass("primary")}
        >
          <CalendarCheck className="w-4 h-4" />
          {inquiryLabel}
        </button>
      )}
      {onMessage && (
        <button
          type="button"
          onClick={() =>
            requireAuth(() => {
              trackLead({ propertyId, channel: "MESSAGE" });
              onMessage();
            })
          }
          className={buttonClass("secondary")}
        >
          <MessageCircle className="w-4 h-4 shrink-0 text-[#A51C30]" />
          <span className="hidden sm:inline">{messageLabel}</span>
          <span className="sm:hidden">Message</span>
        </button>
      )}
      {landlordEmail && (
        <button type="button" onClick={handleEmail} className={buttonClass("secondary")}>
          <Mail className="w-4 h-4 text-[#A51C30]" />
          Email
        </button>
      )}
      <button
        type="button"
        onClick={handleWhatsApp}
        disabled={!waPhone && isAuthenticated}
        className={buttonClass("whatsapp")}
      >
        <WhatsAppIcon className="w-4 h-4" />
        WhatsApp
      </button>
      {landlordPhone && (
        <button type="button" onClick={handlePhone} className={buttonClass("secondary")}>
          <Phone className="w-4 h-4 text-[#A51C30]" />
          Call
        </button>
      )}
    </div>
  );
}
