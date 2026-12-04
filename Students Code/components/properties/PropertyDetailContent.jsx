"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  MapPin,
  BedDouble,
  Wallet,
  ShieldCheck,
  Mail,
  Phone,
} from "lucide-react";
import { getFacilityIcon } from "@/lib/facilities";
import SiteLayout from "@/components/layout/SiteLayout";
import PageSection from "@/components/layout/PageSection";
import PropertyDetailGallery from "@/components/properties/PropertyDetailGallery";
import RichTextContent from "@/components/properties/RichTextContent";
import PropertyDetailHeader from "@/components/properties/PropertyDetailHeader";
import PageHero from "@/components/layout/PageHero";
import PropertyContactBar from "@/components/properties/PropertyContactBar";
import PropertyReportDialog from "@/components/properties/PropertyReportDialog";
import PropertyInquiryDialog from "@/components/properties/PropertyInquiryDialog";
// import PropertyMessagingDisclaimerDialog from "@/components/properties/PropertyMessagingDisclaimerDialog";
import PropertyDetailReviews from "@/components/properties/PropertyDetailReviews";
import { PropertyDetailSkeleton } from "@/components/properties/PropertiesSkeletons";
import propertiesService from "@/lib/api/services/properties.service";
import { mapPropertyDetail } from "@/lib/mappers/property.mapper";
import queryKeys from "@/lib/queryKeys";
import { useAuth } from "@/context/AuthContext";
import { useStudentData } from "@/context/StudentDataContext";
import { useTrackLead } from "@/hooks/useTrackLead";
import { usePropertyChat } from "@/hooks/usePropertyChat";

const PropertyDetailMap = dynamic(
  () => import("@/components/properties/PropertyDetailMap"),
  { ssr: false, loading: () => <div className="property-detail-map property-detail-map--loading" /> },
);

/**
 * @param {{ slug: string }} props
 */
export default function PropertyDetailContent({ slug }) {
  const router = useRouter();
  const { isAuthenticated, openAuth } = useAuth();
  const { isSaved, toggleSave, savePendingId } = useStudentData();
  const { trackViewOnce } = useTrackLead();
  const [reportOpen, setReportOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.properties.detail(`slug-${slug}`),
    queryFn: async () => {
      const raw = await propertiesService.getPropertyBySlug(slug);
      return mapPropertyDetail(raw);
    },
    select: (result) => mapPropertyDetail(result),
    enabled: Boolean(slug),
  });

  const { requestChat } = usePropertyChat(data?.id ?? "");
  // const { disclaimerOpen, acceptDisclaimer, closeDisclaimer } = usePropertyChat(data?.id ?? "");

  useEffect(() => {
    if (data?.id) trackViewOnce(data.id);
  }, [data?.id, trackViewOnce]);

  const saved =
    isAuthenticated && (data?.isSaved === true || (data && isSaved(data.id)));
  const saving = data && savePendingId === data.id;
  const description = data?._raw?.description ?? data?.description ?? "";
  const facilities = Array.isArray(data?.facilities) ? data.facilities : [];

  const handleSave = () => {
    if (!isAuthenticated) {
      openAuth("signin");
      return;
    }
    if (data) toggleSave(data.id, data.title);
  };

  return (
    <SiteLayout>
      {isLoading ? (
        <>
          <section className="relative overflow-hidden bg-[#0A1628] pt-24 sm:pt-28 pb-20 sm:pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
              <div className="h-6 w-32 rounded-full mb-6 bg-white/10" />
              <div className="h-10 sm:h-12 max-w-2xl rounded-lg bg-white/10" />
              <div className="h-5 max-w-md mt-5 rounded-md bg-white/10" />
            </div>
          </section>
          <PageSection bg="white">
            <PropertyDetailSkeleton />
          </PageSection>
        </>
      ) : isError || !data ? (
        <>
          <PageHero compact badge="Property" title="Listing not found" centered={false} wide />
          <PageSection bg="white">
            <div className="property-detail-empty max-w-lg mx-auto">
              <p className="text-sm text-[#6B7280] mt-2">
                This property may have been removed or is no longer available.
              </p>
              <Link href="/properties" className="btn-primary inline-flex mt-8 px-6 py-3 text-sm">
                <span className="relative z-10">Browse listings</span>
              </Link>
            </div>
          </PageSection>
        </>
      ) : (
        <>
          <PropertyDetailHeader
            title={data.title}
            location={data.location}
            universityShort={data.universityShort}
            university={data.university}
            distanceKm={data.distanceKm}
            verified={data.verified}
            featured={data.featured}
            rating={data.rating}
            reviews={data.reviews}
            propertyTypeLabel={data.propertyTypeLabel}
            roomType={data.roomType}
            genderLabel={data.genderLabel}
            saved={saved}
            saving={saving}
            canReport={isAuthenticated}
            onSave={handleSave}
            onReport={() => setReportOpen(true)}
          />

          <PageSection bg="white" className="property-detail-body-section">
            <div className="property-detail-layout">
              <div className="property-detail-gallery-wrap">
                <PropertyDetailGallery
                  images={data.images}
                  videos={data.videos}
                  title={data.title}
                  featured={data.featured}
                  verified={data.verified}
                />
              </div>

              <aside className="property-detail-sidebar">
                <div className="property-detail-booking-card">
                  <p className="text-2xl sm:text-3xl font-black text-[#15314A]">
                    PKR {data.rent.toLocaleString()}
                    <span className="text-sm font-normal text-[#6B7280]"> / month</span>
                  </p>
                  {data.deposit != null && data.deposit > 0 && (
                    <p className="mt-1 flex items-center gap-2 text-sm text-[#6B7280]">
                      <Wallet className="w-4 h-4 shrink-0 text-[#A51C30]" />
                      PKR {data.deposit.toLocaleString()} security deposit
                    </p>
                  )}

                  <ul className="property-detail-stats">
                    <li>
                      <BedDouble className="w-4 h-4 shrink-0 text-[#A51C30]" />
                      <span>
                        <strong>{data.availableRooms}</strong> of {data.rooms} rooms available
                      </span>
                    </li>
                    {data.occupancyLabel && (
                      <li>
                        <ShieldCheck className="w-4 h-4 shrink-0 text-[#A51C30]" />
                        <span>{data.occupancyLabel}</span>
                      </li>
                    )}
                  </ul>

                  {(data.landlordName || data.landlordEmail || data.landlordPhone) && (
                    <div className="property-detail-landlord-contact">
                      <h3 className="property-detail-landlord-contact__title">
                        Landlord contact
                      </h3>
                      {data.landlordName && (
                        <p className="property-detail-landlord-contact__name">
                          {data.landlordName}
                        </p>
                      )}
                      <ul className="property-detail-landlord-contact__list">
                        {data.landlordEmail && (
                          <li>
                            <Mail className="w-4 h-4 shrink-0 text-[#A51C30]" />
                            <a
                              href={`mailto:${data.landlordEmail}`}
                              className="hover:text-[#A51C30] transition-colors break-all"
                            >
                              {data.landlordEmail}
                            </a>
                          </li>
                        )}
                        {data.landlordPhone && (
                          <li>
                            <Phone className="w-4 h-4 shrink-0 text-[#A51C30]" />
                            <a
                              href={`tel:${data.landlordPhone.replace(/\s/g, "")}`}
                              className="hover:text-[#A51C30] transition-colors"
                            >
                              {data.landlordPhone}
                            </a>
                          </li>
                        )}
                      </ul>
                    </div>
                  )}

                  <PropertyContactBar
                    propertyId={data.id}
                    propertySlug={data.slug}
                    landlordEmail={data.landlordEmail}
                    landlordPhone={data.landlordPhone}
                    onInquiry={() => setInquiryOpen(true)}
                    onMessage={requestChat}
                  />

                  {!isAuthenticated && (
                    <p className="mt-3 text-xs text-center text-[#6B7280] leading-relaxed">
                      <button
                        type="button"
                        onClick={() => openAuth("signin")}
                        className="font-semibold text-[#A51C30] hover:underline"
                      >
                        Sign in
                      </button>
                      {" "}to book or message through CiaoNest.
                    </p>
                  )}
                </div>
              </aside>

              <div className="property-detail-main">
                  <section className="property-detail-card">
                    <h2 className="property-detail-section-title">About this property</h2>
                    {description ? (
                      <RichTextContent content={description} />
                    ) : (
                      <p className="text-sm text-[#9CA3AF]">No description provided yet.</p>
                    )}
                  </section>

                  <section className="property-detail-card">
                    <h2 className="property-detail-section-title">Amenities</h2>
                    {facilities.length ? (
                      <ul className="property-detail-amenities">
                        {facilities.map((f) => {
                          const Icon = getFacilityIcon(f);
                          return (
                            <li key={f} className="property-detail-amenity">
                              <Icon className="w-4 h-4 text-[#A51C30]" />
                              {f}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-sm text-[#9CA3AF]">Amenities not listed.</p>
                    )}
                  </section>

                  <section className="property-detail-card">
                    <h2 className="property-detail-section-title">Location</h2>
                    {data.address && (
                      <p className="text-sm text-[#6B7280] mb-5 flex items-start gap-2">
                        <MapPin className="w-4 h-4 shrink-0 text-[#A51C30] mt-0.5" />
                        {data.address}
                      </p>
                    )}
                    <PropertyDetailMap lat={data.lat} lng={data.lng} title={data.title} />
                    <Link
                      href={`/properties?highlight=${data.id}`}
                      className="inline-flex mt-4 text-sm font-semibold text-[#A51C30] hover:underline"
                    >
                      View on browse map →
                    </Link>
                  </section>

                  <PropertyDetailReviews
                    propertyId={data.id}
                    propertyTitle={data.title}
                    rating={data.rating}
                    reviewCount={data.reviews}
                    isAuthenticated={isAuthenticated}
                    onSignIn={() => openAuth("signin")}
                  />
              </div>
            </div>
          </PageSection>
        </>
      )}

      {data && (
        <>
          <PropertyReportDialog
            open={reportOpen}
            onClose={() => setReportOpen(false)}
            propertyId={data.id}
            propertyTitle={data.title}
          />
          <PropertyInquiryDialog
            open={inquiryOpen}
            onClose={() => setInquiryOpen(false)}
            propertyId={data.id}
            propertyTitle={data.title}
            dialogTitle="Book Now"
            submitLabel="Book Now"
            onSuccess={() => router.push("/dashboard/bookings")}
          />
          {/* <PropertyMessagingDisclaimerDialog
            open={disclaimerOpen}
            onClose={closeDisclaimer}
            onAccept={acceptDisclaimer}
            propertyTitle={data.title}
          /> */}
        </>
      )}
    </SiteLayout>
  );
}
