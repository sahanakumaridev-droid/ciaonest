"use client";

import { useState } from "react";
import { CalendarCheck, MessageCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTrackLead } from "@/hooks/useTrackLead";
import { usePropertyChat } from "@/hooks/usePropertyChat";
import PropertyInquiryDialog from "@/components/properties/PropertyInquiryDialog";
// import PropertyMessagingDisclaimerDialog from "@/components/properties/PropertyMessagingDisclaimerDialog";

/**
 * Lead + chat actions for property list cards and map preview.
 *
 * @param {{
 *   property: { id: number|string, title?: string },
 *   layout?: 'inline' | 'stacked',
 *   className?: string,
 *   stopPropagation?: boolean,
 * }} props
 */
export default function PropertyListActions({
  property,
  layout = "inline",
  className = "",
  stopPropagation = true,
}) {
  const { isAuthenticated, openAuth } = useAuth();
  const { trackLead } = useTrackLead();
  const [leadOpen, setLeadOpen] = useState(false);
  const { requestChat } = usePropertyChat(property.id);
  // const { disclaimerOpen, acceptDisclaimer, closeDisclaimer } = usePropertyChat(property.id);

  const wrapClick = (handler) => (e) => {
    if (stopPropagation) e.stopPropagation();
    handler(e);
  };

  const requireAuth = () => {
    if (isAuthenticated) return true;
    openAuth("signin");
    return false;
  };

  const handleSubmitLead = wrapClick(() => {
    if (!requireAuth()) return;
    setLeadOpen(true);
  });

  const handleChat = wrapClick(() => {
    requestChat();
  });

  const isStacked = layout === "stacked";

  return (
    <>
      <div
        className={`property-list-actions ${isStacked ? "property-list-actions--stacked" : ""} ${className}`}
      >
        <button
          type="button"
          onClick={handleSubmitLead}
          className="property-list-actions__btn property-list-actions__btn--primary"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          Book Now
        </button>
        <button
          type="button"
          onClick={handleChat}
          className="property-list-actions__btn property-list-actions__btn--secondary"
          title={isAuthenticated ? undefined : "Sign in to chat on CiaoNest"}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          {isStacked ? "Let's chat" : "Chat"}
        </button>
      </div>

      <PropertyInquiryDialog
        open={leadOpen}
        onClose={() => setLeadOpen(false)}
        propertyId={property.id}
        propertyTitle={property.title}
        dialogTitle="Book Now"
        submitLabel="Book Now"
        onSuccess={() => trackLead({ propertyId: property.id, channel: "MESSAGE" })}
      />

      {/* <PropertyMessagingDisclaimerDialog
        open={disclaimerOpen}
        onClose={closeDisclaimer}
        onAccept={acceptDisclaimer}
        propertyTitle={property.title}
      /> */}
    </>
  );
}
