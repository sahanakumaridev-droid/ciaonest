import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useCreateBlog } from '../../hooks/mutations/useBlogMutations';
import { blogCreateSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';
import BlogFormShared from './BlogFormShared';

export default function BlogsCreate() {
  const navigate = useNavigate();
  const createMutation = useCreateBlog();
  const [coverFile, setCoverFile] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(blogCreateSchema),
    defaultValues: {
      title: '',
      slug: '',
      category: 'Housing Tips',
      excerpt: '',
      content: '',
      tags: '',
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      ogTitle: '',
      ogDescription: '',
      structuredData: '',
      robotsIndex: true,
      robotsFollow: true,
      isFeatured: false,
    },
    mode: 'onChange',
  });

  const buildPayload = (data, status) => {
    const tags = data.tags
      ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    let structuredData = null;
    if (data.structuredData?.trim()) {
      structuredData = JSON.parse(data.structuredData);
    }
    return {
      title: data.title.trim(),
      slug: data.slug?.trim() || null,
      category: data.category?.trim() || null,
      excerpt: data.excerpt.trim(),
      content: data.content,
      tags,
      status,
      isFeatured: Boolean(data.isFeatured),
      metaTitle: data.metaTitle?.trim() || null,
      metaDescription: data.metaDescription?.trim() || null,
      metaKeywords: data.metaKeywords?.trim() || null,
      ogTitle: data.ogTitle?.trim() || null,
      ogDescription: data.ogDescription?.trim() || null,
      structuredData,
      robotsIndex: status === 'DRAFT' ? false : Boolean(data.robotsIndex),
      robotsFollow: status === 'DRAFT' ? false : Boolean(data.robotsFollow),
    };
  };

  const saveDraft = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await createMutation.mutateAsync({
          payload: buildPayload(data, 'DRAFT'),
          files: { coverImage: coverFile },
        });
        toast.success('Draft saved');
        navigate('/blogs');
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
          files: { coverImage: coverFile },
        });
        toast.success('Blog post published');
        navigate('/blogs/active');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );
  const pending = createMutation.isPending || isSubmitting;

  return (
    <div className="animate-fade-in space-y-5 max-w-3xl">
      <div>
        <button
          type="button"
          onClick={() => navigate('/blogs')}
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to blogs
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Create Blog Post</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
          Write an article for the public CiaoNest blog.
        </p>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden"
        noValidate
      >
        <div className="h-[3px] bg-sky-500" />
        <div className="p-5 sm:p-6">
          <BlogFormShared
            register={register}
            control={control}
            errors={errors}
            coverFile={coverFile}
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
