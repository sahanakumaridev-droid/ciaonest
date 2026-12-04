import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import FormPageSkeleton from '../../components/ui/FormPageSkeleton';
import { useJobDetail } from '../../hooks/queries/useJobs';
import { useUpdateJob } from '../../hooks/mutations/useJobMutations';
import { useUniversitiesList } from '../../hooks/queries/useUniversities';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { UI_TO_JOB_TYPE, JOB_TYPE_LABELS } from '../../lib/mappers/job.mapper';
import { jobCreateSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';

function toDateInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function JobsEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: job, isLoading, isError, error } = useJobDetail(id);
  const updateMutation = useUpdateJob();
  const { data: universities = [], isLoading: universitiesLoading } = useUniversitiesList();
  const { cityNames, isLoading: citiesLoading } = useCityFilterOptions({ includeRemote: true });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(jobCreateSchema),
    defaultValues: {
      title: '',
      company: '',
      type: 'Internship',
      universityId: '',
      city: '',
      stipend: '',
      description: '',
      deadline: '',
      requirements: '',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!job) return;
    reset({
      title: job.title ?? '',
      company: job.company ?? '',
      type: job.type ?? JOB_TYPE_LABELS[job.jobType] ?? 'Internship',
      universityId: job.universityId ? String(job.universityId) : '',
      city: job.city && job.city !== '—' ? job.city : '',
      stipend: job.stipend && job.stipend !== '—' ? job.stipend : '',
      description: job.description ?? '',
      deadline: toDateInput(job.deadlineRaw),
      requirements: job.requirements ?? '',
    });
  }, [job, reset]);

  const buildPayload = (data, status) => ({
    title: data.title.trim(),
    company: data.company.trim(),
    description: data.description.trim(),
    requirements: data.requirements?.trim() || null,
    jobType: UI_TO_JOB_TYPE[data.type] ?? job?.jobType ?? 'INTERNSHIP',
    city: data.city || null,
    universityId: data.universityId ? Number(data.universityId) : null,
    stipend: data.stipend?.trim() || null,
    status,
    deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
  });

  const onSave = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await updateMutation.mutateAsync({
          id,
          ...buildPayload(data, job?.statusRaw ?? 'ACTIVE'),
        });
        toast.success('Job updated');
        navigate('/jobs');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const pending = updateMutation.isPending || isSubmitting;

  if (isLoading || universitiesLoading || citiesLoading) {
    return <FormPageSkeleton fieldCount={8} />;
  }

  if (isError || !job) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Job not found'}
      </div>
    );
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
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Edit Job</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{job.title}</p>
      </div>

      <form
        onSubmit={onSave}
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden"
        noValidate
      >
        <div className="h-[3px] bg-indigo-500" />
        <div className="p-5 sm:p-6 space-y-4">
          <FormField label="Job title" required error={errors.title?.message}>
            <input className={inputClassName(Boolean(errors.title))} {...register('title')} />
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
              <input className={inputClassName(Boolean(errors.stipend))} {...register('stipend')} />
            </FormField>
            <FormField label="Application deadline" error={errors.deadline?.message}>
              <input type="date" className={inputClassName(Boolean(errors.deadline))} {...register('deadline')} />
            </FormField>
          </div>
          <FormField label="Requirements" error={errors.requirements?.message}>
            <textarea className={textareaClassName(Boolean(errors.requirements))} {...register('requirements')} />
          </FormField>
        </div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t border-[var(--border)] bg-[var(--muted)]/20">
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="px-4 py-2 border border-[var(--border)] rounded-xl text-sm font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-2 px-5 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold disabled:opacity-60"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
