import { ExternalLink, FileText } from 'lucide-react';
import { resolveMediaUrl } from '../../lib/mediaUrl';

/**
 * @param {{
 *   proofUrl?: string|null,
 *   proofFileName?: string|null,
 *   notes?: string|null,
 *   className?: string,
 * }} props
 */
export default function PaymentProofFileLink({
  proofUrl,
  proofFileName,
  notes,
  className = '',
}) {
  const url = resolveMediaUrl(proofUrl);
  const label = proofFileName?.trim() || 'View payment proof';

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 text-xs font-semibold text-theme-500 hover:text-theme-600 hover:underline mt-1 ${className}`}
      >
        <FileText className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{label}</span>
        <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
      </a>
    );
  }

  if (notes?.trim()) {
    return <p className={`text-xs text-[var(--muted-foreground)] mt-1 ${className}`}>{notes}</p>;
  }

  return null;
}
