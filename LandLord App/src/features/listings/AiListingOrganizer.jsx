import { useState } from 'react';
import { Sparkles, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import propertiesService from '../../api/services/properties.service';
import ErrorTraits from '../../lib/traits/error.traits';

/**
 * @param {{ onApply: (organized: object) => void }} props
 */
export default function AiListingOrganizer({ onApply }) {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [organized, setOrganized] = useState(null);

  const run = async () => {
    const text = rawText.trim();
    if (text.length < 20) {
      toast.error('Paste at least a short property description (20+ characters).');
      return;
    }
    setLoading(true);
    try {
      const data = await propertiesService.organizeListing(text);
      setOrganized(data);
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-theme-500/20 bg-theme-500/[0.04] p-4 sm:p-5 space-y-3">
      <div className="flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-theme-500 mt-0.5 shrink-0" />
        <div>
          <h2 className="text-sm font-bold text-[var(--foreground)]">Create listing with AI</h2>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5 leading-relaxed">
            Paste raw notes. We only organize what you wrote — no invented amenities or prices. Review before publishing.
          </p>
        </div>
      </div>
      <textarea
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        rows={5}
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--input-background)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-theme-500/30"
        placeholder="Girls hostel near UCP. 18k monthly. AC rooms. Food available. Wifi. Generator. Security guard. Five minutes from university."
      />
      <button
        type="button"
        onClick={run}
        disabled={loading}
        className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-theme-500 text-white text-xs font-bold hover:bg-theme-600 disabled:opacity-60 transition-transform duration-160 ease-out active:scale-[0.97]"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
        Organize listing
      </button>

      {organized && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-theme-500">Review organized listing</p>
          <div>
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">Title</p>
            <p className="text-sm font-bold">{organized.title}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">Description</p>
            <div
              className="text-sm text-[var(--foreground)] prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: organized.description }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <p><span className="text-[var(--muted-foreground)]">Type</span> · {organized.type}</p>
            <p><span className="text-[var(--muted-foreground)]">Gender</span> · {organized.gender}</p>
            <p><span className="text-[var(--muted-foreground)]">Rent</span> · {organized.rent ?? '—'}</p>
            <p><span className="text-[var(--muted-foreground)]">Deposit</span> · {organized.deposit ?? '—'}</p>
          </div>
          {organized.facilities?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {organized.facilities.map((f) => (
                <span key={f} className="px-2 py-0.5 rounded-full bg-[var(--muted)] text-[11px] font-semibold">{f}</span>
              ))}
            </div>
          )}
          {organized.rules?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[var(--muted-foreground)]">Rules</p>
              <ul className="text-xs list-disc pl-4 mt-1 space-y-0.5">
                {organized.rules.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              onApply(organized);
              toast.success('Fields filled — edit anything before you publish.');
            }}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-theme-500/30 text-theme-500 text-xs font-bold hover:bg-theme-500/10 transition-transform duration-160 ease-out active:scale-[0.97]"
          >
            <Check className="w-3.5 h-3.5" />
            Use this and continue editing
          </button>
        </div>
      )}
    </div>
  );
}
