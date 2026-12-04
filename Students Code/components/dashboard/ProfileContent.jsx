"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import FormSectionSkeleton from "@/components/dashboard/FormSectionSkeleton";
import { FormField } from "@/components/ui/FormField";
import FormInput from "@/components/ui/FormInput";
import { useAuth } from "@/context/AuthContext";
import { useStudentProfile } from "@/hooks/queries/useStudentProfile";
import { useUpdateStudentProfile } from "@/hooks/mutations/useStudentProfileMutation";
import { profileFormToPatch, mapStudentProfile } from "@/lib/mappers/student.mapper";
import { useUniversityFilterOptions } from "@/hooks/queries/useUniversityFilterOptions";
import { studentProfileSchema } from "@/lib/validation/profile.schema";
import { BUDGET_MIN, BUDGET_MAX } from "@/lib/properties/searchConstants";
import ErrorTraits from "@/lib/traits/error.traits";

const GENDERS = [
  { id: "all", label: "No preference" },
  { id: "boys", label: "Boys" },
  { id: "girls", label: "Girls" },
  { id: "coed", label: "Co-ed" },
];

const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Graduate", "Other"];

export default function ProfileContent() {
  const { user, updateProfile } = useAuth();
  const { data: profile, isLoading } = useStudentProfile();
  const updateMutation = useUpdateStudentProfile();
  const { data: universities = [] } = useUniversityFilterOptions();
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(studentProfileSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      universityId: "",
      program: "",
      year: "",
      city: "",
      genderPreference: "all",
      budgetMin: BUDGET_MIN,
      budgetMax: BUDGET_MAX,
    },
  });

  useEffect(() => {
    if (!profile && !user) return;

    const source = { ...user, ...profile };
    reset({
      fullName: source.fullName?.trim() || user?.fullName?.trim() || "",
      phone: source.phone ?? user?.phone ?? "",
      universityId: source.universityId ? String(source.universityId) : "",
      program: source.program ?? user?.program ?? "",
      year: source.year ?? user?.year ?? "",
      city: source.city ?? user?.city ?? "",
      genderPreference: source.genderPreference ?? user?.genderPreference ?? "all",
      budgetMin: source.budget?.[0] ?? user?.budget?.[0] ?? BUDGET_MIN,
      budgetMax: source.budget?.[1] ?? user?.budget?.[1] ?? BUDGET_MAX,
    });
  }, [profile, user, reset]);

  const onSubmit = async (values) => {
    try {
      const raw = await updateMutation.mutateAsync(profileFormToPatch(values));
      const mapped = mapStudentProfile(raw);
      if (mapped) updateProfile(mapped);
      setSaved(true);
      toast.success("Profile updated");
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  if (isLoading && !profile) {
    return (
      <div className="space-y-6">
        <DashboardHeader title="Profile" subtitle="Help us personalize your search" />
        <FormSectionSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader title="Profile" subtitle="Help us personalize your search" />

      <form onSubmit={handleSubmit(onSubmit)} className="dashboard-card space-y-6">
        <div className="grid sm:grid-cols-2 gap-5">
          <FormField
            id="profile-name"
            label="Full name"
            required
            showError
            error={errors.fullName?.message}
          >
            <FormInput id="profile-name" {...register("fullName")} placeholder="Your full name" />
          </FormField>
          <FormField id="profile-email" label="Email">
            <FormInput
              id="profile-email"
              value={profile?.email ?? user?.email ?? ""}
              readOnly
              className="opacity-60 pointer-events-none"
            />
          </FormField>
          <FormField id="profile-phone" label="Phone" showError error={errors.phone?.message}>
            <FormInput
              id="profile-phone"
              type="tel"
              {...register("phone")}
              placeholder="+92 3XX XXXXXXX"
            />
          </FormField>
          <FormField id="profile-city" label="City" showError error={errors.city?.message}>
            <FormInput id="profile-city" {...register("city")} placeholder="Islamabad" />
          </FormField>
        </div>

        <FormField id="profile-uni" label="University">
          <select
            id="profile-uni"
            {...register("universityId")}
            className="w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm text-[#15314A] bg-white outline-none focus:border-[#A51C30]/40 min-h-[48px]"
          >
            <option value="">Select university</option>
            {universities.map((u) => (
              <option key={u.id} value={String(u.id)}>
                {u.label}
              </option>
            ))}
          </select>
        </FormField>

        <div className="grid sm:grid-cols-2 gap-5">
          <FormField id="profile-program" label="Program" showError error={errors.program?.message}>
            <FormInput
              id="profile-program"
              {...register("program")}
              placeholder="e.g. BS Computer Science"
            />
          </FormField>
          <FormField id="profile-year" label="Year">
            <select
              id="profile-year"
              {...register("year")}
              className="w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm text-[#15314A] bg-white outline-none focus:border-[#A51C30]/40 min-h-[48px]"
            >
              <option value="">Select year</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField id="profile-gender" label="Housing preference">
          <Controller
            name="genderPreference"
            control={control}
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {GENDERS.map((g) => (
                  <label
                    key={g.id}
                    className={`px-3.5 py-2 rounded-full text-sm font-medium border cursor-pointer transition-colors ${
                      field.value === g.id
                        ? "bg-[#A51C30] border-[#A51C30] text-white"
                        : "bg-[#FAFBFC] border-[#15314A]/12 text-[#4B5563]"
                    }`}
                  >
                    <input
                      type="radio"
                      value={g.id}
                      checked={field.value === g.id}
                      onChange={() => field.onChange(g.id)}
                      className="sr-only"
                    />
                    {g.label}
                  </label>
                ))}
              </div>
            )}
          />
        </FormField>

        <div>
          <p className="text-sm font-semibold text-[#15314A] mb-2">Monthly budget (PKR)</p>
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              id="budget-min"
              type="number"
              {...register("budgetMin", { valueAsNumber: true })}
              min={BUDGET_MIN}
              max={BUDGET_MAX}
            />
            <FormInput
              id="budget-max"
              type="number"
              {...register("budgetMax", { valueAsNumber: true })}
              min={BUDGET_MIN}
              max={BUDGET_MAX}
            />
          </div>
          {errors.budgetMax?.message && (
            <p className="text-xs text-[#A51C30] mt-1">{errors.budgetMax.message}</p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="btn-primary px-8 py-3 text-sm w-full sm:w-auto justify-center disabled:opacity-60"
          >
            <span className="btn-shimmer" />
            <span className="relative z-10">
              {updateMutation.isPending ? "Saving…" : "Save profile"}
            </span>
          </button>
          {saved && (
            <span className="inline-flex items-center justify-center gap-1.5 text-sm text-emerald-600 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Profile saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
