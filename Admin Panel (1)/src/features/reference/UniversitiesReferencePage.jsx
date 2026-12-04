import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { FormField, inputClassName } from '../../components/forms/FormField';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useUniversitiesList } from '../../hooks/queries/useUniversities';
import { useCitiesList } from '../../hooks/queries/useCities';
import { useAreasList } from '../../hooks/queries/useAreas';
import {
  useCreateUniversity,
  useUpdateUniversity,
  useDeleteUniversity,
  useUploadUniversityLogo,
  useUploadUniversityThumbnail,
  useDetectUniversityAccent,
} from '../../hooks/mutations/useReferenceMutations';
import { universityReferenceSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import ErrorTraits from '../../lib/traits/error.traits';
import { slugFromName } from '../../lib/mappers/reference.mapper';
import ReferenceImageUpload from './components/ReferenceImageUpload';
import AccentColorField from './components/AccentColorField';
import UniversityCardPreview from './components/UniversityCardPreview';
import { buildUniversityColumns } from './_referenceColumns';

const defaultValues = {
  name: '',
  shortName: '',
  slug: '',
  cityId: 0,
  sortOrder: 0,
  isActive: true,
  isFeatured: false,
  accentColor: '#1B3A5C',
  accentColorAuto: false,
  areaIds: [],
};

export default function UniversitiesReferencePage() {
  const { data: universities = [], isLoading, isError, error } = useUniversitiesList();
  const { data: cities = [] } = useCitiesList();

  const createMutation = useCreateUniversity();
  const updateMutation = useUpdateUniversity();
  const deleteMutation = useDeleteUniversity();
  const logoMutation = useUploadUniversityLogo();
  const thumbMutation = useUploadUniversityThumbnail();
  const detectMutation = useDetectUniversityAccent();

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
    resolver: zodResolver(universityReferenceSchema),
    defaultValues,
    mode: 'onChange',
  });

  const isNew = !editing?.id && !savedId;
  const watched = watch();
  const cityIdNum = watched.cityId ? Number(watched.cityId) : null;
  const { data: cityAreas = [] } = useAreasList(cityIdNum ? { cityId: cityIdNum } : {});

  useEffect(() => {
    if (!drawerOpen) return;
    if (editing) {
      reset({
        name: editing.name,
        shortName: editing.shortName ?? '',
        slug: editing.slug,
        cityId: editing.cityId ?? 0,
        sortOrder: editing.sortOrder ?? 0,
        isActive: editing.isActive,
        isFeatured: editing.isFeatured ?? false,
        accentColor: editing.accentColor || '#1B3A5C',
        accentColorAuto: editing.accentColorAuto,
        areaIds: editing.areaIds ?? [],
      });
    } else {
      reset({
        ...defaultValues,
        cityId: cities[0]?.id ?? 0,
      });
    }
  }, [drawerOpen, editing, reset, cities]);

  useEffect(() => {
    if (isNew && watched.shortName) {
      setValue('slug', slugFromName(watched.shortName || watched.name), { shouldValidate: true });
    }
  }, [watched.shortName, watched.name, isNew, setValue]);

  const { search, setSearch, filtered } = useTableState(
    universities,
    ['name', 'shortName', 'city', 'slug'],
    {},
  );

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
        title: 'Delete university?',
        description: `"${row.shortName || row.name}" will be removed.`,
        confirmLabel: 'Delete',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await deleteMutation.mutateAsync(row.id);
        toast.success('University deleted');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [deleteMutation, confirm],
  );

  const handleToggleFeatured = useCallback(
    async (row) => {
      const next = !row.isFeatured;
      try {
        await updateMutation.mutateAsync({ id: row.id, isFeatured: next });
        toast.success(next ? 'University marked as featured' : 'Featured removed');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation],
  );

  const columns = useMemo(
    () => buildUniversityColumns({ onEdit: openEdit, onDelete: handleDelete, onToggleFeatured: handleToggleFeatured }),
    [handleDelete, handleToggleFeatured],
  );
  const handleExport = useTableExport(columns, filtered, 'universities');

  const onSave = useThrottledSubmit(
    handleSubmit(async (form) => {
      const payload = {
        name: form.name.trim(),
        shortName: form.shortName?.trim() || null,
        slug: form.slug.trim() || slugFromName(form.shortName || form.name),
        cityId: form.cityId,
        sortOrder: form.sortOrder,
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        accentColor: form.accentColor,
        accentColorAuto: form.accentColorAuto,
        areaIds: form.areaIds,
      };

      try {
        if (editing?.id || savedId) {
          const id = editing?.id ?? savedId;
          await updateMutation.mutateAsync({ id, ...payload });
          toast.success('University updated');
        } else {
          await createMutation.mutateAsync(payload);
          toast.success('University created');
        }
        closeDrawer();
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const recordId = editing?.id ?? savedId;
  const previewAreas = cityAreas.filter((a) => watched.areaIds?.includes(a.id));
  const pending = createMutation.isPending || updateMutation.isPending || isSubmitting;

  if (isLoading) return <TablePageSkeleton columnCount={5} />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load universities'}
      </div>
    );
  }

  return (
    <>
      <PageShell
        title="Universities"
        description="Logos, accent colors, and area links for university category cards."
        addLabel="Add university"
        onAdd={openCreate}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search universities…"
        onExport={handleExport}
      >
        <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage="No universities yet." />
      </PageShell>

      <DetailDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        title={editing ? editing.shortName || editing.name : 'New university'}
        subtitle="Logo drives auto accent detection; override with the color picker."
        width="max-w-lg"
      >
        <form onSubmit={onSave} className="space-y-4" noValidate>
          <UniversityCardPreview
            name={watched.name}
            shortName={watched.shortName}
            logoUrl={editing?.logoUrl}
            thumbnailUrl={editing?.thumbnailUrl}
            accentColor={watched.accentColor}
            areas={previewAreas}
          />

          {recordId && (
            <>
              <ReferenceImageUpload
                label="Logo"
                imageUrl={editing?.logoUrl}
                pending={logoMutation.isPending}
                onUpload={async (file) => {
                  const data = await logoMutation.mutateAsync({
                    id: recordId,
                    file,
                    applyAccent: watched.accentColorAuto,
                  });
                  setEditing(data);
                  setValue('accentColor', data.accentColor || watched.accentColor, { shouldValidate: true });
                  setValue('accentColorAuto', data.accentColorAuto, { shouldValidate: true });
                  toast.success('Logo uploaded');
                }}
              />
              <ReferenceImageUpload
                label="Card thumbnail (optional)"
                imageUrl={editing?.thumbnailUrl}
                pending={thumbMutation.isPending}
                aspect="wide"
                onUpload={async (file) => {
                  const data = await thumbMutation.mutateAsync({ id: recordId, file });
                  setEditing(data);
                  toast.success('Thumbnail updated');
                }}
              />
            </>
          )}

          <Controller
            name="accentColor"
            control={control}
            render={({ field: accentField }) => (
              <Controller
                name="accentColorAuto"
                control={control}
                render={({ field: autoField }) => (
                  <AccentColorField
                    value={accentField.value}
                    onChange={(hex) => {
                      accentField.onChange(hex);
                      autoField.onChange(false);
                    }}
                    auto={autoField.value}
                    onAutoChange={autoField.onChange}
                    detectPending={detectMutation.isPending}
                    onDetect={
                      recordId
                        ? async () => {
                            try {
                              const data = await detectMutation.mutateAsync(recordId);
                              setEditing(data);
                              setValue('accentColor', data.accentColor || accentField.value, {
                                shouldValidate: true,
                              });
                              setValue('accentColorAuto', true, { shouldValidate: true });
                              toast.success('Accent detected from logo');
                            } catch (err) {
                              toast.error(ErrorTraits.normalize(err).message);
                            }
                          }
                        : undefined
                    }
                  />
                )}
              />
            )}
          />
          {errors.accentColor?.message && (
            <p className="text-xs text-destructive">{errors.accentColor.message}</p>
          )}

          <FormField label="Full name" required error={errors.name?.message}>
            <input className={inputClassName(Boolean(errors.name))} {...register('name')} />
          </FormField>
          <FormField label="Short name" error={errors.shortName?.message}>
            <input className={inputClassName(Boolean(errors.shortName))} {...register('shortName')} />
          </FormField>
          <FormField label="Slug" required error={errors.slug?.message}>
            <input className={inputClassName(Boolean(errors.slug))} {...register('slug')} />
          </FormField>
          <FormField label="City" required error={errors.cityId?.message}>
            <select
              className={inputClassName(Boolean(errors.cityId))}
              {...register('cityId', { valueAsNumber: true })}
            >
              <option value={0}>Select city</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Areas in city" error={errors.areaIds?.message}>
            <Controller
              name="areaIds"
              control={control}
              render={({ field }) => (
                <div className="max-h-32 overflow-y-auto border border-[var(--border)] rounded-lg p-2 space-y-1">
                  {!cityIdNum && (
                    <p className="text-xs text-[var(--muted-foreground)]">Select a city first.</p>
                  )}
                  {cityAreas.map((a) => (
                    <label key={a.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={field.value.includes(a.id)}
                        onChange={() => {
                          const next = new Set(field.value);
                          if (next.has(a.id)) next.delete(a.id);
                          else next.add(a.id);
                          field.onChange([...next]);
                        }}
                      />
                      {a.name}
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

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('isFeatured')} />
            Featured on student homepage
          </label>

          <button
            type="submit"
            disabled={pending}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl disabled:opacity-50"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save university
          </button>
        </form>
      </DetailDrawer>
      {ConfirmDialogHost}
    </>
  );
}
