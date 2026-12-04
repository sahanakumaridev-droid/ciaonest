import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useHomeTestimonialsList } from '../../hooks/queries/useHomeTestimonials';
import {
  useCreateHomeTestimonial,
  useUpdateHomeTestimonial,
  useDeleteHomeTestimonial,
  useUploadHomeTestimonialAvatar,
} from '../../hooks/mutations/useReferenceMutations';
import { homeTestimonialReferenceSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import ErrorTraits from '../../lib/traits/error.traits';
import ReferenceImageUpload from './components/ReferenceImageUpload';
import { buildTestimonialColumns } from './_referenceColumns';

function initialsFromName(name) {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

const defaultValues = {
  name: '',
  universityLabel: '',
  body: '',
  rating: 5,
  isActive: true,
};

export default function TestimonialsReferencePage() {
  const { data: testimonials = [], isLoading, isError, error } = useHomeTestimonialsList();
  const createMutation = useCreateHomeTestimonial();
  const updateMutation = useUpdateHomeTestimonial();
  const deleteMutation = useDeleteHomeTestimonial();
  const avatarMutation = useUploadHomeTestimonialAvatar();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [pendingAvatar, setPendingAvatar] = useState(null);
  const [pendingAvatarPreview, setPendingAvatarPreview] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(homeTestimonialReferenceSchema),
    defaultValues,
    mode: 'onChange',
  });

  const nameValue = watch('name');

  useEffect(() => {
    if (!drawerOpen) return;
    if (editing) {
      reset({
        name: editing.name,
        universityLabel: editing.universityLabel,
        body: editing.body,
        rating: editing.rating ?? 5,
        isActive: editing.isActive,
      });
    } else {
      reset(defaultValues);
    }
  }, [drawerOpen, editing, reset]);

  const clearPendingAvatar = useCallback(() => {
    setPendingAvatar(null);
    setPendingAvatarPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const { search, setSearch, filtered } = useTableState(
    testimonials,
    ['name', 'universityLabel', 'body'],
    {},
  );

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setEditing(null);
    setSavedId(null);
    clearPendingAvatar();
  }, [clearPendingAvatar]);

  const openCreate = () => {
    setEditing(null);
    setSavedId(null);
    clearPendingAvatar();
    setDrawerOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setSavedId(row.id);
    clearPendingAvatar();
    setDrawerOpen(true);
  };

  useEffect(() => () => {
    if (pendingAvatarPreview) URL.revokeObjectURL(pendingAvatarPreview);
  }, [pendingAvatarPreview]);

  const { confirm, ConfirmDialogHost } = useConfirmAction();

  const handleDelete = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Delete review?',
        description: `"${row.name}" will be removed from the student homepage.`,
        confirmLabel: 'Delete',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await deleteMutation.mutateAsync(row.id);
        toast.success('Review deleted');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [deleteMutation, confirm],
  );

  const columns = useMemo(
    () => buildTestimonialColumns({ onEdit: openEdit, onDelete: handleDelete }),
    [handleDelete],
  );
  const handleExport = useTableExport(columns, filtered, 'testimonials');

  const onSave = useThrottledSubmit(
    handleSubmit(async (form) => {
      const payload = {
        name: form.name.trim(),
        universityLabel: form.universityLabel.trim(),
        body: form.body.trim(),
        rating: form.rating,
        isActive: form.isActive,
      };

      try {
        if (editing?.id || savedId) {
          const id = editing?.id ?? savedId;
          await updateMutation.mutateAsync({ id, ...payload });
          toast.success('Review updated');
        } else {
          const hadAvatar = Boolean(pendingAvatar);
          const created = await createMutation.mutateAsync(payload);
          if (hadAvatar) {
            await avatarMutation.mutateAsync({ id: created.id, file: pendingAvatar });
          }
          toast.success(hadAvatar ? 'Review created with avatar' : 'Review created');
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
  const avatarPreview = editing?.avatarUrl ?? pendingAvatarPreview;
  const avatarFallback = !avatarPreview ? initialsFromName(nameValue || editing?.name) : undefined;

  if (isLoading) return <TablePageSkeleton columnCount={5} />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load reviews'}
      </div>
    );
  }

  return (
    <>
      <PageShell
        title="Student reviews"
        description="Testimonials shown in the “What Students Say” carousel on the student homepage."
        addLabel="Add review"
        onAdd={openCreate}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search reviews…"
        onExport={handleExport}
      >
        <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage="No reviews yet." />
      </PageShell>

      <DetailDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        title={editing ? `Edit ${editing.name}` : 'New review'}
        subtitle="Displayed on the student homepage testimonials slider."
        width="max-w-md"
      >
        <form onSubmit={onSave} className="space-y-4" noValidate>
          <ReferenceImageUpload
            label="Avatar image"
            imageUrl={avatarPreview}
            fallbackText={avatarFallback}
            pending={avatarMutation.isPending}
            hint={
              recordId
                ? 'Optional — without a photo, initials are generated from the student name.'
                : 'Optional — uploads when you save. Without a photo, initials are auto-generated.'
            }
            onUpload={async (file) => {
              if (recordId) {
                const data = await avatarMutation.mutateAsync({ id: recordId, file });
                setEditing(data);
                toast.success('Avatar uploaded');
                return;
              }
              clearPendingAvatar();
              setPendingAvatar(file);
              setPendingAvatarPreview(URL.createObjectURL(file));
            }}
          />

          <FormField label="Student name" required error={errors.name?.message}>
            <input className={inputClassName(Boolean(errors.name))} {...register('name')} />
          </FormField>

          <FormField label="University / location" required error={errors.universityLabel?.message}>
            <input
              className={inputClassName(Boolean(errors.universityLabel))}
              placeholder="e.g. NUST Islamabad"
              {...register('universityLabel')}
            />
          </FormField>

          <FormField label="Star rating" required error={errors.rating?.message}>
            <select
              className={inputClassName(Boolean(errors.rating))}
              {...register('rating', { valueAsNumber: true })}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n === 1 ? '' : 's'}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Review text" required error={errors.body?.message}>
            <textarea
              rows={5}
              className={textareaClassName(Boolean(errors.body))}
              {...register('body')}
            />
          </FormField>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('isActive')} />
            Active on homepage
          </label>

          <button
            type="submit"
            disabled={pending}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl disabled:opacity-50"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save review
          </button>
        </form>
      </DetailDrawer>
      {ConfirmDialogHost}
    </>
  );
}
