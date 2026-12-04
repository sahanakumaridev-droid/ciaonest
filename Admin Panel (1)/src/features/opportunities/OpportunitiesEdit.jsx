import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FormPageSkeleton from '../../components/ui/FormPageSkeleton';
import { useUpdateOpportunity } from '../../hooks/mutations/useOpportunityMutations';
import { useUniversitiesList } from '../../hooks/queries/useUniversities';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import opportunitiesService from '../../api/services/opportunities.service.js';
import {
  mapOpportunityRow,
  UI_TO_OPPORTUNITY_CATEGORY,
  OPPORTUNITY_CATEGORY_LABELS,
} from '../../lib/mappers/opportunity.mapper';
import { opportunityCreateSchema } from '../../lib/validation/admin-forms.schema';
import queryKeys from '../../lib/queryKeys.js';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';
import OpportunityFormShared from './OpportunityFormShared';

function toDateInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function OpportunitiesEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const updateMutation = useUpdateOpportunity();
  const { data: universities = [], isLoading: universitiesLoading } = useUniversitiesList();
  const { cityNames, isLoading: citiesLoading } = useCityFilterOptions({ includeRemote: true });
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const { data: raw, isLoading } = useQuery({
    queryKey: queryKeys.opportunities.detail(id),
    queryFn: () => opportunitiesService.getOpportunity(id),
  });
  const opp = mapOpportunityRow(raw);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(opportunityCreateSchema),
    defaultValues: {
      title: '',
      category: 'General',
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

  useEffect(() => {
    if (!opp) return;
    reset({
      title: opp.title ?? '',
      category: opp.category ?? OPPORTUNITY_CATEGORY_LABELS.GENERAL,
      summary: opp.summary ?? '',
      description: opp.description ?? '',
      provider: opp.provider !== '—' ? opp.provider : '',
      externalUrl: opp.externalUrl ?? '',
      universityId: opp.universityId ? String(opp.universityId) : '',
      city: opp.city !== '—' ? opp.city : '',
      tags: (opp.tags ?? []).join(', '),
      isPinned: opp.isPinned ?? false,
      startsAt: toDateInput(opp.startsAtRaw),
      expiresAt: toDateInput(opp.expiresAtRaw),
      sortOrder: String(opp.sortOrder ?? 0),
    });
  }, [opp, reset]);

  const buildPayload = (data, status) => {
    const tags = data.tags
      ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    return {
      title: data.title.trim(),
      category: UI_TO_OPPORTUNITY_CATEGORY[data.category] ?? opp?.categoryRaw ?? 'GENERAL',
      summary: data.summary.trim(),
      description: data.description,
      provider: data.provider?.trim() || null,
      externalUrl: data.externalUrl?.trim() || null,
      universityId: data.universityId ? Number(data.universityId) : null,
      city: data.city || null,
      tags,
      isPinned: Boolean(data.isPinned),
      status: status ?? opp?.statusRaw ?? 'DRAFT',
      startsAt: data.startsAt ? new Date(data.startsAt).toISOString() : null,
      expiresAt: data.expiresAt ? new Date(data.expiresAt).toISOString() : null,
      sortOrder: Number(data.sortOrder) || 0,
    };
  };

  const onSave = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await updateMutation.mutateAsync({
          id,
          payload: buildPayload(data),
          files: { attachment: attachmentFile, coverImage: coverFile },
        });
        toast.success('Opportunity updated');
        navigate('/opportunities');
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

  if (!opp) {
    return <p className="text-sm text-destructive">Opportunity not found.</p>;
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
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Edit Opportunity</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{opp.title}</p>
      </div>

      <form
        onSubmit={onSave}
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
            existingAttachmentUrl={opp.attachmentUrl}
            existingCoverUrl={opp.coverImageUrl}
          />
        </div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t border-[var(--border)] bg-[var(--muted)]/20">
          <button
            type="button"
            disabled={pending}
            onClick={() => onSave()}
            className="flex items-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold disabled:opacity-60"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
