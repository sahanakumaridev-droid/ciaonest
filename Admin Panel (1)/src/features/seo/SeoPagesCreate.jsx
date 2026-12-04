import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SeoPageForm from './SeoPageForm';
import { useCreateSeoPage } from '../../hooks/mutations/useSeoPageMutations';

export default function SeoPagesCreate() {
  const navigate = useNavigate();
  const createMutation = useCreateSeoPage();

  return (
    <div className="space-y-6 max-w-4xl">
      <button
        type="button"
        onClick={() => navigate('/seo')}
        className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to SEO list
      </button>
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)]">Add SEO metadata</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Create metadata for a student app route.
        </p>
      </div>
      <SeoPageForm
        submitLabel="Create"
        isSubmitting={createMutation.isPending}
        onSubmit={async (payload) => {
          const created = await createMutation.mutateAsync(payload);
          navigate(`/seo/${created.id}/edit`);
        }}
      />
    </div>
  );
}
