import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { useCitiesList } from '../../hooks/queries/useCities';
import {
  useCreateCity,
  useUpdateCity,
  useDeleteCity,
  useUploadCityThumbnail,
} from '../../hooks/mutations/useReferenceMutations';
import { cityReferenceSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import ErrorTraits from '../../lib/traits/error.traits';
import ReferenceImageUpload from './components/ReferenceImageUpload';
import { buildCityColumns } from './_referenceColumns';

const defaultValues = {
  name: '',
  isActive: true,
};

export default function CitiesReferencePage() {
  const { data: cities = [], isLoading, isError, error } = useCitiesList();
  const createMutation = useCreateCity();
  const updateMutation = useUpdateCity();
  const deleteMutation = useDeleteCity();
  const thumbMutation = useUploadCityThumbnail();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [pendingThumb, setPendingThumb] = useState(null);
  const [pendingThumbPreview, setPendingThumbPreview] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(cityReferenceSchema),
    defaultValues,
    mode: 'onChange',
  });

  useEffect(() => {
    if (!drawerOpen) return;
    if (editing) {
      reset({
        name: editing.name,
        isActive: editing.isActive,
      });
    } else {
      reset(defaultValues);
    }
  }, [drawerOpen, editing, reset]);

  const { search, setSearch, filtered } = useTableState(cities, ['name'], {});

  const clearPendingThumb = useCallback(() => {
    setPendingThumb(null);
    setPendingThumbPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setEditing(null);
    setSavedId(null);
    clearPendingThumb();
  }, [clearPendingThumb]);

  const openCreate = () => {
    setEditing(null);
    setSavedId(null);
    clearPendingThumb();
    setDrawerOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setSavedId(row.id);
    clearPendingThumb();
    setDrawerOpen(true);
  };

  useEffect(() => () => {
    if (pendingThumbPreview) URL.revokeObjectURL(pendingThumbPreview);
  }, [pendingThumbPreview]);

  const { confirm, ConfirmDialogHost } = useConfirmAction();

  const handleDelete = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Delete city?',
        description: `"${row.name}" and its areas will be removed.`,
        confirmLabel: 'Delete',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await deleteMutation.mutateAsync(row.id);
        toast.success('City deleted');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [deleteMutation, confirm],
  );

  const columns = useMemo(
    () => buildCityColumns({ onEdit: openEdit, onDelete: handleDelete }),
    [handleDelete],
  );
  const handleExport = useTableExport(columns, filtered, 'cities');

  const onSave = useThrottledSubmit(
    handleSubmit(async (form) => {
      const payload = {
        name: form.name.trim(),
        isActive: form.isActive,
      };

      try {
        if (editing?.id || savedId) {
          const id = editing?.id ?? savedId;
          await updateMutation.mutateAsync({ id, ...payload });
          toast.success('City updated');
        } else {
          const hadThumbnail = Boolean(pendingThumb);
          const created = await createMutation.mutateAsync(payload);
          if (hadThumbnail) {
            await thumbMutation.mutateAsync({ id: created.id, file: pendingThumb });
          }
          toast.success(hadThumbnail ? 'City created with thumbnail' : 'City created');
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

  if (isLoading) return <TablePageSkeleton columnCount={5} />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load cities'}
      </div>
    );
  }

  return (
    <>
      <PageShell
        title="Cities"
        description="Launch cities with thumbnails for the student home page."
        addLabel="Add city"
        onAdd={openCreate}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search cities…"
        onExport={handleExport}
      >
        <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage="No cities yet." />
      </PageShell>

      <DetailDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        title={editing ? `Edit ${editing.name}` : 'New city'}
        subtitle="Slug is generated automatically from the city name."
        width="max-w-md"
      >
        <form onSubmit={onSave} className="space-y-4" noValidate>
          <ReferenceImageUpload
            label="City thumbnail"
            imageUrl={editing?.thumbnailUrl ?? pendingThumbPreview}
            pending={thumbMutation.isPending}
            aspect="wide"
            hint={
              recordId
                ? 'JPG, PNG or WebP. Max 5MB.'
                : 'Optional — uploads when you save the new city.'
            }
            onUpload={async (file) => {
              if (recordId) {
                const data = await thumbMutation.mutateAsync({ id: recordId, file });
                setEditing((prev) => ({ ...prev, thumbnailUrl: data.thumbnailUrl }));
                toast.success('Thumbnail updated');
                return;
              }
              clearPendingThumb();
              setPendingThumb(file);
              setPendingThumbPreview(URL.createObjectURL(file));
            }}
          />

          <FormField label="Name" required error={errors.name?.message}>
            <input className={inputClassName(Boolean(errors.name))} {...register('name')} />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('isActive')} />
            Active on student site
          </label>

          <button
            type="submit"
            disabled={pending}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl disabled:opacity-50"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save city
          </button>
        </form>
      </DetailDrawer>
      {ConfirmDialogHost}
    </>
  );
}
