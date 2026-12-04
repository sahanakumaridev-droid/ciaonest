import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import FormPageSkeleton from '../../components/ui/FormPageSkeleton';
import { useCreateJob } from '../../hooks/mutations/useJobMutations';
import { useUniversitiesList } from '../../hooks/queries/useUniversities';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { UI_TO_JOB_TYPE, JOB_TYPE_LABELS } from '../../lib/mappers/job.mapper';
import { jobCreateSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';

export default function JobsCreate() {
  const navigate = useNavigate();
  const createMutation = useCreateJob();
  const { data: universities = [], isLoading: universitiesLoading } = useUniversitiesList();
  const { cityNames, isLoading: citiesLoading } = useCityFilterOptions({ includeRemote: true });
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(jobCreateSchema),
    defaultValues: {
      title: '',
      company: 'CiaoNest Pakistan',
      type: 'Internship',
      universityId: '',
      city: 'Islamabad',
      stipend: '',
      description: '',
      deadline: '',
      requirements: '',
    },
    mode: 'onChange',
  });

  const buildPayload = (data, status) => ({
    title: data.title.trim(),
    company: data.company.trim(),
    description: data.description.trim(),
    requirements: data.requirements?.trim() || null,
    jobType: UI_TO_JOB_TYPE[data.type] ?? 'INTERNSHIP',
    city: data.city || null,
    universityId: data.universityId ? Number(data.universityId) : null,
    stipend: data.stipend?.trim() || null,
    status,
    deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
  });

  const saveDraft = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await createMutation.mutateAsync(buildPayload(data, 'DRAFT'));
        toast.success('Job saved as draft');
        navigate('/jobs');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const publishJob = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await createMutation.mutateAsync(buildPayload(data, 'ACTIVE'));
        toast.success('Job published');
        navigate('/jobs/active');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const onNext = async () => {
    const ok = await trigger(['title', 'company', 'type', 'description']);
    if (ok) setStep(2);
  };

  const pending = createMutation.isPending || isSubmitting;

  if (universitiesLoading || citiesLoading) {
    return <FormPageSkeleton fieldCount={7} />;
  }

  return (
    <div className="animate-fade-in space-y-5 max-w-3xl">
      <div>
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to jobs
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Create Job</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">Post a new student opportunity or internship.</p>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden"
        noValidate
      >
        <div className="h-[3px] bg-indigo-500" />
        <div className="p-5 sm:p-6 space-y-4">
          {step === 1 && (
            <>
              <FormField label="Job title" required error={errors.title?.message}>
                <input
                  className={inputClassName(Boolean(errors.title))}
                  {...register('title')}
                  placeholder="e.g. Campus Ambassador"
                />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Company" required error={errors.company?.message}>
                  <input className={inputClassName(Boolean(errors.company))} {...register('company')} />
                </FormField>
                <FormField label="Type" required error={errors.type?.message}>
                  <select className={inputClassName(Boolean(errors.type))} {...register('type')}>
                    {Object.values(JOB_TYPE_LABELS).map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </FormField>
              </div>
              <FormField label="Description" required error={errors.description?.message}>
                <textarea className={textareaClassName(Boolean(errors.description))} {...register('description')} />
              </FormField>
            </>
          )}
          {step === 2 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Target university" error={errors.universityId?.message}>
                  <select className={inputClassName(Boolean(errors.universityId))} {...register('universityId')}>
                    <option value="">All universities</option>
                    {universities.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.shortName ?? u.name}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Location" required error={errors.city?.message}>
                  <select className={inputClassName(Boolean(errors.city))} {...register('city')}>
                    {cityNames.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Stipend / salary" error={errors.stipend?.message}>
                  <input
                    className={inputClassName(Boolean(errors.stipend))}
                    {...register('stipend')}
                    placeholder="PKR 15,000/mo"
                  />
                </FormField>
                <FormField label="Application deadline" error={errors.deadline?.message}>
                  <input type="date" className={inputClassName(Boolean(errors.deadline))} {...register('deadline')} />
                </FormField>
              </div>
              <FormField label="Requirements" error={errors.requirements?.message}>
                <textarea
                  className={textareaClassName(Boolean(errors.requirements))}
                  {...register('requirements')}
                  placeholder="Eligibility, skills…"
                />
              </FormField>
            </>
          )}
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 px-5 py-4 border-t border-[var(--border)] bg-[var(--muted)]/20">
          <button
            type="button"
            disabled={pending}
            onClick={() => saveDraft()}
            className="text-sm font-semibold text-[var(--muted-foreground)] disabled:opacity-60"
          >
            Save as draft
          </button>
          <div className="flex gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-[var(--border)] rounded-xl text-sm font-bold"
              >
                Back
              </button>
            )}
            {step < 2 ? (
              <button
                type="button"
                onClick={onNext}
                className="flex items-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={pending}
                onClick={() => publishJob()}
                className="flex items-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold disabled:opacity-60"
              >
                {pending && <Loader2 className="w-4 h-4 animate-spin" />}
                Publish job
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
