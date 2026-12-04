"use client";

import { useState } from "react";
import { Briefcase, FileText, Loader2, MapPin, Search, X } from "lucide-react";
import { toast } from "sonner";
import ListPager from "@/components/ui/ListPager";
import { useAuth } from "@/context/AuthContext";
import { useJobsList, useMyJobApplications } from "@/hooks/queries/useJobs";
import { useApplyToJob } from "@/hooks/mutations/useJobMutations";
import ErrorTraits from "@/lib/traits/error.traits";

export const JOB_TYPE_LABELS = {
  INTERNSHIP: "Internship",
  PART_TIME: "Part-time",
  FULL_TIME: "Full Time",
  CONTRACT_BASE: "Contract-based",
  SCHOLARSHIP: "Scholarship",
  CAMPUS_JOB: "Campus job",
};

const CV_ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/**
 * @param {{ variant?: 'public' | 'dashboard' }} props
 */
export default function CareersJobList({ variant = "public" }) {
  const { isAuthenticated } = useAuth();
  const isDashboard = variant === "dashboard";
  const cardClass = isDashboard
    ? "dashboard-card"
    : "rounded-2xl border border-[#15314A]/10 bg-white p-5 sm:p-6 shadow-sm";

  const {
    jobs,
    search,
    setSearch,
    pagination,
    isLoading,
    isError,
  } = useJobsList({ status: "ACTIVE" });

  const { applications, pagination: appsPagination } = useMyJobApplications({
    enabled: isAuthenticated,
  });

  const applyMutation = useApplyToJob();
  const [notes, setNotes] = useState({});
  const [cvs, setCvs] = useState({});
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [guestAppliedIds, setGuestAppliedIds] = useState(new Set());
  const [guestContact, setGuestContact] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const appliedJobIds = new Set([
    ...applications.map((a) => a.jobId),
    ...guestAppliedIds,
  ]);

  const handleCvChange = (jobId, file) => {
    if (!file) {
      setCvs((prev) => ({ ...prev, [jobId]: null }));
      return;
    }
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      toast.error("Upload a PDF or Word document (.pdf, .doc, .docx)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("CV must be 10 MB or smaller");
      return;
    }
    setCvs((prev) => ({ ...prev, [jobId]: file }));
  };

  const handleApply = async (jobId) => {
    const cv = cvs[jobId];
    if (!cv) {
      toast.error("Please upload your CV before applying");
      return;
    }

    if (!isAuthenticated) {
      const name = guestContact.fullName.trim();
      const email = guestContact.email.trim();
      if (!name || !email) {
        toast.error("Enter your full name and email to apply");
        return;
      }
    }

    setApplyingJobId(jobId);
    try {
      await applyMutation.mutateAsync({
        jobId,
        coverNote: notes[jobId] ?? "",
        cv,
        applicantName: guestContact.fullName.trim() || undefined,
        applicantEmail: guestContact.email.trim() || undefined,
        applicantPhone: guestContact.phone.trim() || undefined,
      });
      toast.success("Application submitted");
      setNotes((prev) => ({ ...prev, [jobId]: "" }));
      setCvs((prev) => ({ ...prev, [jobId]: null }));
      if (!isAuthenticated) {
        setGuestAppliedIds((prev) => new Set([...prev, jobId]));
      }
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    } finally {
      setApplyingJobId(null);
    }
  };

  return (
    <div className="space-y-6">
      {isAuthenticated && applications.length > 0 && (
        <section className={cardClass}>
          <h2 className="text-sm font-bold text-[#15314A] mb-3">Your applications</h2>
          <ul className="space-y-2 text-sm">
            {applications.map((app) => (
              <li
                key={app.id}
                className="flex justify-between gap-2 py-2 border-b border-[#15314A]/6 last:border-0"
              >
                <span className="font-medium text-[#15314A]">
                  {app.job?.title ?? `Job #${app.jobId}`}
                </span>
                <div className="text-right shrink-0">
                  <span className="text-xs text-[#6B7280] uppercase block">{app.status}</span>
                  {app.resumeUrl && (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-[#A51C30] font-medium hover:underline mt-0.5 inline-flex items-center gap-1"
                    >
                      <FileText className="w-3 h-3" />
                      CV
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <ListPager
            page={appsPagination.page}
            totalPages={appsPagination.totalPages}
            total={appsPagination.total}
            onPageChange={appsPagination.setPage}
            suffix="applications"
            className="mt-2 rounded-lg border border-[#15314A]/10"
          />
        </section>
      )}

      {!isAuthenticated && (
        <section className={cardClass}>
          <h2 className="text-sm font-bold text-[#15314A] mb-3">Your details</h2>
          <p className="text-xs text-[#6B7280] mb-4">
            Anyone can apply — no account required. We&apos;ll use these details for your application.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#15314A] mb-1.5">
                Full name <span className="text-[#A51C30]">*</span>
              </label>
              <input
                type="text"
                value={guestContact.fullName}
                onChange={(e) =>
                  setGuestContact((prev) => ({ ...prev, fullName: e.target.value }))
                }
                placeholder="Your full name"
                className="w-full rounded-xl border border-[#15314A]/12 px-3 py-2.5 text-sm outline-none focus:border-[#A51C30]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#15314A] mb-1.5">
                Email <span className="text-[#A51C30]">*</span>
              </label>
              <input
                type="email"
                value={guestContact.email}
                onChange={(e) =>
                  setGuestContact((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#15314A]/12 px-3 py-2.5 text-sm outline-none focus:border-[#A51C30]/40"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#15314A] mb-1.5">
                Phone <span className="text-[#9CA3AF] font-normal">(optional)</span>
              </label>
              <input
                type="tel"
                value={guestContact.phone}
                onChange={(e) =>
                  setGuestContact((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+92 300 1234567"
                className="w-full rounded-xl border border-[#15314A]/12 px-3 py-2.5 text-sm outline-none focus:border-[#A51C30]/40"
              />
            </div>
          </div>
        </section>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            pagination.setPage(1);
          }}
          placeholder="Search jobs by title, company, city…"
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#15314A]/12 text-sm outline-none focus:border-[#A51C30]/40 bg-white"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-[#A51C30]" />
        </div>
      ) : isError ? (
        <p className="text-sm text-[#A51C30]">Could not load jobs.</p>
      ) : jobs.length === 0 ? (
        <div className={`${cardClass} text-center py-14`}>
          <Briefcase className="w-12 h-12 text-[#A51C30]/30 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-[#15314A]">No active openings</h2>
          <p className="mt-2 text-sm text-[#6B7280]">Check back soon for new opportunities.</p>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {jobs.map((job) => {
              const applied = appliedJobIds.has(job.id);
              return (
                <li key={job.id} className={cardClass}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#15314A]">{job.title}</h3>
                      <p className="text-sm text-[#6B7280]">{job.company}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A51C30] bg-[#A51C30]/8 px-2 py-1 rounded-full">
                      {JOB_TYPE_LABELS[job.jobType] ?? job.jobType}
                    </span>
                  </div>
                  {job.city && (
                    <p className="text-xs text-[#6B7280] mt-2 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {job.city}
                    </p>
                  )}
                  {job.stipend && (
                    <p className="text-sm font-semibold text-[#15314A] mt-2">{job.stipend}</p>
                  )}
                  <p className="text-sm text-[#4B5563] mt-3 line-clamp-3">{job.description}</p>
                  {applied ? (
                    <p className="mt-4 text-sm font-medium text-emerald-700">Application submitted</p>
                  ) : (
                    <div className="mt-4 space-y-2">
                      <textarea
                        rows={2}
                        value={notes[job.id] ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [job.id]: e.target.value }))
                        }
                        placeholder="Optional cover note…"
                        className="w-full rounded-xl border border-[#15314A]/12 px-3 py-2 text-sm outline-none focus:border-[#A51C30]/40"
                      />
                      <div>
                        <label className="block text-xs font-semibold text-[#15314A] mb-1.5">
                          CV / Resume <span className="text-[#A51C30]">*</span>
                        </label>
                        {cvs[job.id] ? (
                          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[#15314A]/12 bg-[#FAFBFC]">
                            <FileText className="w-4 h-4 text-[#A51C30] shrink-0" />
                            <span className="text-sm text-[#15314A] truncate flex-1">
                              {cvs[job.id].name}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCvChange(job.id, null)}
                              className="p-1 rounded-lg text-[#6B7280] hover:bg-[#15314A]/6"
                              aria-label="Remove CV"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-dashed border-[#A51C30]/30 text-sm font-medium text-[#6B7280] hover:border-[#A51C30]/50 hover:text-[#A51C30] cursor-pointer transition-colors">
                            <FileText className="w-4 h-4" />
                            Upload PDF or Word
                            <input
                              type="file"
                              accept={CV_ACCEPT}
                              className="sr-only"
                              onChange={(e) => handleCvChange(job.id, e.target.files?.[0] ?? null)}
                            />
                          </label>
                        )}
                        <p className="mt-1 text-[10px] text-[#9CA3AF]">PDF, DOC, or DOCX · max 10 MB</p>
                      </div>
                      <button
                        type="button"
                        disabled={applyMutation.isPending || !cvs[job.id]}
                        onClick={() => handleApply(job.id)}
                        className="btn-primary px-5 py-2.5 text-sm disabled:opacity-60"
                      >
                        {applyMutation.isPending && applyingJobId === job.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <span className="relative z-10">Apply</span>
                        )}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <ListPager
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={pagination.setPage}
            suffix="jobs"
            className="rounded-xl border border-[#15314A]/10 bg-white"
          />
        </>
      )}
    </div>
  );
}
