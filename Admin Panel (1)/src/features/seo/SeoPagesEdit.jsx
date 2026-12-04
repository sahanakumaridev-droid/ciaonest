import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import FormPageSkeleton from '../../components/ui/FormPageSkeleton';
import SeoPageForm from './SeoPageForm';
import { useSeoPageDetail } from '../../hooks/queries/useSeoPages';
import { useUpdateSeoPage, useDeleteSeoPage } from '../../hooks/mutations/useSeoPageMutations';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import ErrorTraits from '../../lib/traits/error.traits';

export default function SeoPagesEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const { data, isLoading, isError, error } = useSeoPageDetail(id);
  const updateMutation = useUpdateSeoPage();
  const deleteMutation = useDeleteSeoPage();

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Delete SEO entry?',
      description: `Remove metadata for ${data?.pagePath}?`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    await deleteMutation.mutateAsync(id);
    navigate('/seo');
  };

  if (isLoading) return <FormPageSkeleton />;
  if (isError || !data) {
    return <p className="text-sm text-red-600">{ErrorTraits.normalize(error).message}</p>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {ConfirmDialogHost}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/seo')}
          className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to SEO list
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteMutation.isPending}
          className="inline-flex items-center gap-2 text-sm text-red-600 hover:underline disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)]">Edit SEO — {data.pagePath}</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Last updated {new Date(data.updatedAt).toLocaleString()}
        </p>
      </div>
      <SeoPageForm
        initial={data}
        submitLabel="Save changes"
        isSubmitting={updateMutation.isPending}
        onSubmit={(payload) => updateMutation.mutateAsync({ id, payload })}
      />
    </div>
  );
}
