import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FormPageSkeleton from '../../components/ui/FormPageSkeleton';
import { useCreateOpportunity } from '../../hooks/mutations/useOpportunityMutations';
import { useUniversitiesList } from '../../hooks/queries/useUniversities';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { UI_TO_OPPORTUNITY_CATEGORY } from '../../lib/mappers/opportunity.mapper';
import { opportunityCreateSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';
import OpportunityFormShared from './OpportunityFormShared';

export default function OpportunitiesCreate() {
  const navigate = useNavigate();
  const createMutation = useCreateOpportunity();
  const { data: universities = [], isLoading: universitiesLoading } = useUniversitiesList();
  const { cityNames, isLoading: citiesLoading } = useCityFilterOptions({ includeRemote: true });
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(opportunityCreateSchema),
    defaultValues: {
      title: '',
      category: 'Free course',
      summary: '',
      description: '',
      provider: '',
      externalUrl: '',
      universityId: '',
      city: '',
      tags: '',
      isPinned: false,
      startsAt: '',
      expiresAt: '',
      sortOrder: '0',
    },
    mode: 'onChange',
  });

  const buildPayload = (data, status) => {
    const tags = data.tags
      ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    return {
      title: data.title.trim(),
      category: UI_TO_OPPORTUNITY_CATEGORY[data.category] ?? 'GENERAL',
      summary: data.summary.trim(),
      description: data.description,
      provider: data.provider?.trim() || null,
      externalUrl: data.externalUrl?.trim() || null,
      universityId: data.universityId ? Number(data.universityId) : null,
      city: data.city || null,
      tags,
      isPinned: Boolean(data.isPinned),
      status,
      startsAt: data.startsAt ? new Date(data.startsAt).toISOString() : null,
      expiresAt: data.expiresAt ? new Date(data.expiresAt).toISOString() : null,
      sortOrder: Number(data.sortOrder) || 0,
    };
  };

  const saveDraft = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await createMutation.mutateAsync({
          payload: buildPayload(data, 'DRAFT'),
          files: { attachment: attachmentFile, coverImage: coverFile },
        });
        toast.success('Draft saved');
        navigate('/opportunities');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const publish = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await createMutation.mutateAsync({
          payload: buildPayload(data, 'ACTIVE'),
          files: { attachment: attachmentFile, coverImage: coverFile },
        });
        toast.success('Opportunity published');
        navigate('/opportunities/active');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );
  const pending = createMutation.isPending || isSubmitting;

  if (universitiesLoading || citiesLoading) {
    return <FormPageSkeleton fieldCount={8} />;
  }

  return (
    <div className="animate-fade-in space-y-5 max-w-3xl">
      <div>
        <button
          type="button"
          onClick={() => navigate('/opportunities')}
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to opportunities
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Create Opportunity</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
          Publish a course, internship link, study notes, or other student resource.
        </p>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden"
        noValidate
      >
        <div className="h-[3px] bg-violet-500" />
        <div className="p-5 sm:p-6">
          <OpportunityFormShared
            register={register}
            control={control}
            errors={errors}
            universities={universities}
            cityNames={cityNames}
            attachmentFile={attachmentFile}
            coverFile={coverFile}
            onAttachmentChange={setAttachmentFile}
            onCoverChange={setCoverFile}
          />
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
          <button
            type="button"
            disabled={pending}
            onClick={() => publish()}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold disabled:opacity-60"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Publish
          </button>
        </div>
      </form>
    </div>
  );
}
