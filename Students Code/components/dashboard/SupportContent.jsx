"use client";

import { useState } from "react";
import { Loader2, Shield } from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { FormField } from "@/components/ui/FormField";
import { useComplaintsList } from "@/hooks/queries/useComplaints";
import { useCreateComplaint } from "@/hooks/mutations/useComplaintMutations";
import ErrorTraits from "@/lib/traits/error.traits";

const TYPES = [
  { value: "LISTING", label: "Listing issue" },
  { value: "LANDLORD", label: "Landlord conduct" },
  { value: "PROPERTY", label: "Property / safety" },
  { value: "PLATFORM", label: "Platform / account" },
  { value: "PAYMENT", label: "Payment" },
  { value: "SAFETY", label: "Safety concern" },
];

export default function SupportContent() {
  const { data: complaints = [], isLoading } = useComplaintsList();
  const createMutation = useCreateComplaint();
  const [form, setForm] = useState({
    type: "LISTING",
    subject: "",
    description: "",
    listingUrl: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        type: form.type,
        subject: form.subject.trim(),
        description: form.description.trim(),
        listingUrl: form.listingUrl.trim() || undefined,
        priority: "MEDIUM",
      });
      toast.success("Complaint submitted", {
        description: "Our team will review and respond.",
      });
      setForm({ type: "LISTING", subject: "", description: "", listingUrl: "" });
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Support & complaints"
        subtitle="Report issues with listings, landlords, or the platform"
      />

      <form onSubmit={handleSubmit} className="dashboard-card space-y-4">
        <FormField id="complaint-type" label="Type" required>
          <select
            id="complaint-type"
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            className="w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm outline-none focus:border-[#A51C30]/40 min-h-[48px]"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="complaint-subject" label="Subject" required>
          <input
            id="complaint-subject"
            value={form.subject}
            onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            className="w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm outline-none focus:border-[#A51C30]/40"
            required
            minLength={3}
          />
        </FormField>
        <FormField id="complaint-url" label="Listing URL (optional)">
          <input
            id="complaint-url"
            type="text"
            inputMode="url"
            value={form.listingUrl}
            onChange={(e) => setForm((f) => ({ ...f, listingUrl: e.target.value }))}
            placeholder="https://ciaonest.com/properties/your-listing"
            className="w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm outline-none focus:border-[#A51C30]/40"
          />
        </FormField>
        <FormField id="complaint-desc" label="Description" required>
          <textarea
            id="complaint-desc"
            rows={5}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-xl border border-[#15314A]/12 px-3 py-2.5 text-sm outline-none resize-y min-h-[120px] focus:border-[#A51C30]/40"
            required
            minLength={10}
          />
        </FormField>
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="btn-primary px-6 py-3 text-sm disabled:opacity-60"
        >
          {createMutation.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <span className="relative z-10">Submit complaint</span>
          )}
        </button>
      </form>

      <section className="dashboard-card">
        <h2 className="text-sm font-bold text-[#15314A] flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-[#A51C30]" />
          Your complaints
        </h2>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-[#A51C30]" />
          </div>
        ) : complaints.length === 0 ? (
          <p className="text-sm text-[#6B7280]">No complaints submitted yet.</p>
        ) : (
          <ul className="space-y-3">
            {complaints.map((c) => (
              <li key={c.id} className="py-3 border-b border-[#15314A]/6 last:border-0">
                <div className="flex justify-between gap-2">
                  <p className="font-semibold text-sm text-[#15314A]">{c.subject}</p>
                  <span className="text-[10px] font-bold uppercase text-[#6B7280]">
                    {c.status}
                  </span>
                </div>
                <p className="text-xs text-[#9CA3AF] mt-1">{c.type}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
