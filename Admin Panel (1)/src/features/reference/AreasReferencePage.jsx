import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { FormField, inputClassName } from '../../components/forms/FormField';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useAreasList } from '../../hooks/queries/useAreas';
import { useCitiesList } from '../../hooks/queries/useCities';
import { useUniversitiesList } from '../../hooks/queries/useUniversities';
import {
  useCreateArea,
  useUpdateArea,
  useDeleteArea,
  useUploadAreaThumbnail,
} from '../../hooks/mutations/useReferenceMutations';
import { areaReferenceSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import ErrorTraits from '../../lib/traits/error.traits';
import { slugFromName } from '../../lib/mappers/reference.mapper';
import ReferenceImageUpload from './components/ReferenceImageUpload';
import { buildAreaColumns } from './_referenceColumns';

const defaultValues = {
  name: '',
  slug: '',
  description: '',
  sortOrder: 0,
  isActive: true,
  isFeatured: false,
  universityIds: [],
};

const FEATURED_AREAS_MAX = 10;

export default function AreasReferencePage() {
  const { cityId } = useParams();
  const cityIdNum = Number(cityId);
  const { data: cities = [] } = useCitiesList();
  const city = cities.find((c) => c.id === cityIdNum);

  const { data: areas = [], isLoading, isError, error } = useAreasList({ cityId: cityIdNum });
  const { data: featuredAreas = [] } = useAreasList({
    isFeatured: 'true',
    paginated: 'false',
  });
  const featuredCount = featuredAreas.length;
  const { data: universities = [] } = useUniversitiesList({ cityId: cityIdNum });

  const createMutation = useCreateArea();
  const updateMutation = useUpdateArea();
  const deleteMutation = useDeleteArea();
  const thumbMutation = useUploadAreaThumbnail();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [savedId, setSavedId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(areaReferenceSchema),
    defaultValues,
    mode: 'onChange',
  });

  const isNew = !editing?.id && !savedId;
  const nameValue = watch('name');
  const isFeaturedValue = watch('isFeatured');
  const featuredSlotsFull = featuredCount >= FEATURED_AREAS_MAX && !isFeaturedValue;

  useEffect(() => {
    if (!drawerOpen) return;
    if (editing) {
      reset({
        name: editing.name,
        slug: editing.slug,
        description: editing.description ?? '',
        sortOrder: editing.sortOrder ?? 0,
        isActive: editing.isActive,
        isFeatured: editing.isFeatured ?? false,
        universityIds: editing.universityIds ?? [],
      });
    } else {
      reset(defaultValues);
    }
  }, [drawerOpen, editing, reset]);

  useEffect(() => {
    if (isNew && nameValue) {
      setValue('slug', slugFromName(nameValue), { shouldValidate: true });
    }
  }, [nameValue, isNew, setValue]);

  const { search, setSearch, filtered } = useTableState(areas, ['name', 'slug'], {});

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setEditing(null);
    setSavedId(null);
  }, []);

  const openCreate = () => {
    setEditing(null);
    setSavedId(null);
    setDrawerOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setSavedId(row.id);
    setDrawerOpen(true);
  };

  const { confirm, ConfirmDialogHost } = useConfirmAction();

  const handleDelete = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Delete area?',
        description: `"${row.name}" will be removed.`,
        confirmLabel: 'Delete',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await deleteMutation.mutateAsync(row.id);
        toast.success('Area deleted');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [deleteMutation, confirm],
  );

  const handleToggleFeatured = useCallback(
    async (row) => {
      const next = !row.isFeatured;
      if (next && featuredCount >= FEATURED_AREAS_MAX) {
        toast.error(`Only ${FEATURED_AREAS_MAX} areas can be featured on the student homepage`);
        return;
      }
      try {
        await updateMutation.mutateAsync({ id: row.id, isFeatured: next });
        toast.success(next ? 'Area marked as featured' : 'Featured removed');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation, featuredCount],
  );

  const columns = useMemo(
    () =>
      buildAreaColumns({
        onEdit: openEdit,
        onDelete: handleDelete,
        onToggleFeatured: handleToggleFeatured,
        featuredCount,
      }),
    [handleDelete, handleToggleFeatured, featuredCount],
  );
  const handleExport = useTableExport(columns, filtered, 'areas');

  const onSave = useThrottledSubmit(
    handleSubmit(async (form) => {
      const payload = {
        cityId: cityIdNum,
        name: form.name.trim(),
        slug: form.slug.trim() || slugFromName(form.name),
        description: form.description?.trim() || null,
        sortOrder: form.sortOrder,
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        universityIds: form.universityIds,
      };

      try {
        if (editing?.id || savedId) {
          const id = editing?.id ?? savedId;
          await updateMutation.mutateAsync({ id, ...payload });
          toast.success('Area updated');
        } else {
          await createMutation.mutateAsync(payload);
          toast.success('Area created');
        }
        closeDrawer();
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const recordId = editing?.id ?? savedId;
  const pending = createMutation.isPending || updateMutation.isPending || isSubmitting;

  if (!cityIdNum) {
    return <div className="p-8 text-sm text-destructive">Invalid city.</div>;
  }

  if (isLoading) return <TablePageSkeleton columnCount={4} showAddButton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load areas'}
      </div>
    );
  }

  return (
    <>
      <div className="mb-4">
        <Link
          to="/reference/cities"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to cities
        </Link>
      </div>

      <PageShell
        title={city ? `Areas — ${city.name}` : 'Areas'}
        description={`Neighborhoods linked to universities. Homepage featured: ${featuredCount}/${FEATURED_AREAS_MAX} (student homepage shows featured areas only).`}
        addLabel="Add area"
        onAdd={openCreate}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search areas…"
        onExport={handleExport}
      >
        <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage="No areas for this city." />
      </PageShell>

      <DetailDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        title={editing ? `Edit ${editing.name}` : 'New area'}
        subtitle={city?.name}
        width="max-w-md"
      >
        <form onSubmit={onSave} className="space-y-4" noValidate>
          {recordId && (
            <ReferenceImageUpload
              label="Area thumbnail"
              imageUrl={editing?.thumbnailUrl}
              pending={thumbMutation.isPending}
              aspect="wide"
              onUpload={async (file) => {
                const data = await thumbMutation.mutateAsync({ id: recordId, file });
                setEditing((prev) => ({ ...prev, thumbnailUrl: data.thumbnailUrl }));
                toast.success('Thumbnail updated');
              }}
            />
          )}

          <FormField label="Name" required error={errors.name?.message}>
            <input className={inputClassName(Boolean(errors.name))} {...register('name')} />
          </FormField>
          <FormField label="Slug" required error={errors.slug?.message}>
            <input className={inputClassName(Boolean(errors.slug))} {...register('slug')} />
          </FormField>
          <FormField label="Linked universities" error={errors.universityIds?.message}>
            <Controller
              name="universityIds"
              control={control}
              render={({ field }) => (
                <div className="max-h-40 overflow-y-auto border border-[var(--border)] rounded-lg p-2 space-y-1">
                  {universities.length === 0 && (
                    <p className="text-xs text-[var(--muted-foreground)] px-1">No universities in this city yet.</p>
                  )}
                  {universities.map((u) => (
                    <label key={u.id} className="flex items-center gap-2 text-sm px-1 py-0.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={field.value.includes(u.id)}
                        onChange={() => {
                          const next = new Set(field.value);
                          if (next.has(u.id)) next.delete(u.id);
                          else next.add(u.id);
                          field.onChange([...next]);
                        }}
                      />
                      {u.shortName || u.name}
                    </label>
                  ))}
                </div>
              )}
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('isActive')} />
            Active
          </label>

          <label className={`flex items-center gap-2 text-sm ${featuredSlotsFull ? 'opacity-50' : ''}`}>
            <input type="checkbox" {...register('isFeatured')} disabled={featuredSlotsFull} />
            Featured on student homepage
          </label>
          {featuredSlotsFull && (
            <p className="text-xs text-[var(--muted-foreground)]">
              {FEATURED_AREAS_MAX} areas are already featured. Remove one before adding another.
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl disabled:opacity-50"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save area
          </button>
        </form>
      </DetailDrawer>
      {ConfirmDialogHost}
    </>
  );
}
