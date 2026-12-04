import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FormPageSkeleton from '../../components/ui/FormPageSkeleton';
import { useUpdateBlog } from '../../hooks/mutations/useBlogMutations';
import blogsService from '../../api/services/blogs.service.js';
import { mapBlogRow } from '../../lib/mappers/blog.mapper';
import { blogCreateSchema } from '../../lib/validation/admin-forms.schema';
import queryKeys from '../../lib/queryKeys.js';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';
import BlogFormShared from './BlogFormShared';

export default function BlogsEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const updateMutation = useUpdateBlog();
  const [coverFile, setCoverFile] = useState(null);

  const { data: raw, isLoading } = useQuery({
    queryKey: queryKeys.blogs.detail(id),
    queryFn: () => blogsService.getBlog(id),
  });
  const blog = useMemo(() => mapBlogRow(raw), [raw]);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(blogCreateSchema),
    defaultValues: {
      title: '',
      slug: '',
      category: '',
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

  // Reset only when server data changes — not on every mapped object identity
  useEffect(() => {
    if (!raw) return;
    const mapped = mapBlogRow(raw);
    reset({
      title: mapped.title ?? '',
      slug: mapped.slug ?? '',
      category: mapped.categoryRaw ?? '',
      excerpt: mapped.excerpt ?? '',
      content: mapped.content ?? '',
      tags: (mapped.tags ?? []).join(', '),
      metaTitle: mapped.metaTitle ?? '',
      metaDescription: mapped.metaDescription ?? '',
      metaKeywords: mapped.metaKeywords ?? '',
      ogTitle: mapped.ogTitle ?? '',
      ogDescription: mapped.ogDescription ?? '',
      structuredData: mapped.structuredData ?? '',
      robotsIndex: Boolean(mapped.robotsIndex),
      robotsFollow: Boolean(mapped.robotsFollow),
      isFeatured: Boolean(mapped.isFeatured),
    });
  }, [raw, reset]);

  const buildPayload = (data) => {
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
      status: blog?.statusRaw ?? 'DRAFT',
      isFeatured: Boolean(data.isFeatured),
      metaTitle: data.metaTitle?.trim() || null,
      metaDescription: data.metaDescription?.trim() || null,
      metaKeywords: data.metaKeywords?.trim() || null,
      ogTitle: data.ogTitle?.trim() || null,
      ogDescription: data.ogDescription?.trim() || null,
      structuredData,
      robotsIndex: Boolean(data.robotsIndex),
      robotsFollow: Boolean(data.robotsFollow),
    };
  };

  const onSave = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        await updateMutation.mutateAsync({
          id,
          payload: buildPayload(data),
          files: { coverImage: coverFile },
        });
        toast.success('Blog post updated');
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
        await updateMutation.mutateAsync({
          id,
          payload: { ...buildPayload(data), status: 'ACTIVE', robotsIndex: true, robotsFollow: true },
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

  const pending = updateMutation.isPending || isSubmitting;

  if (isLoading) {
    return <FormPageSkeleton fieldCount={8} />;
  }

  if (!blog) {
    return <p className="text-sm text-destructive">Blog post not found.</p>;
  }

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
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Edit Blog Post</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{blog.title}</p>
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
            existingCoverUrl={blog.coverImageUrl}
          />
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 px-5 py-4 border-t border-[var(--border)] bg-[var(--muted)]/20">
          <button
            type="button"
            disabled={pending}
            onClick={() => onSave()}
            className="text-sm font-semibold text-[var(--muted-foreground)] disabled:opacity-60"
          >
            Save changes
          </button>
          {blog.statusRaw !== 'ACTIVE' ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => publish()}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold disabled:opacity-60"
            >
              {pending && <Loader2 className="w-4 h-4 animate-spin" />}
              Publish
            </button>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => onSave()}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold disabled:opacity-60"
            >
              {pending && <Loader2 className="w-4 h-4 animate-spin" />}
              Save changes
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
