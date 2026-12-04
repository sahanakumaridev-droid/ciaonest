import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Link2,
  Table,
  Palette,
  Pilcrow,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const TEXT_COLORS = [
  { label: 'Default', value: '' },
  { label: 'Brand red', value: '#C93A4E' },
  { label: 'Navy', value: '#15314A' },
  { label: 'Gray', value: '#6B7280' },
  { label: 'Green', value: '#059669' },
  { label: 'Blue', value: '#2563EB' },
  { label: 'Orange', value: '#EA580C' },
  { label: 'Black', value: '#111827' },
];

/**
 * @param {{
 *   value?: string,
 *   onChange: (html: string) => void,
 *   placeholder?: string,
 *   error?: boolean,
 *   minHeight?: string,
 * }} props
 */
export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Write the full description…',
  error = false,
  minHeight = '180px',
}) {
  const editorRef = useRef(null);
  const [colorOpen, setColorOpen] = useState(false);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const next = value || '';
    if (el.innerHTML !== next) {
      el.innerHTML = next;
    }
  }, [value]);

  const sync = () => {
    onChange(editorRef.current?.innerHTML ?? '');
  };

  const run = (command, valueArg = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, valueArg);
    sync();
  };

  const formatBlock = (tag) => {
    run('formatBlock', tag);
  };

  const insertLink = () => {
    const url = window.prompt('Enter URL (https://…)');
    if (!url?.trim()) return;
    run('createLink', url.trim());
  };

  const insertTable = () => {
    editorRef.current?.focus();
    const html = `
<table>
  <thead>
    <tr><th>Column 1</th><th>Column 2</th><th>Column 3</th></tr>
  </thead>
  <tbody>
    <tr><td>Cell</td><td>Cell</td><td>Cell</td></tr>
    <tr><td>Cell</td><td>Cell</td><td>Cell</td></tr>
  </tbody>
</table>
<p><br></p>`;
    document.execCommand('insertHTML', false, html);
    sync();
  };

  const applyColor = (color) => {
    editorRef.current?.focus();
    if (!color) {
      document.execCommand('removeFormat', false, null);
      // Prefer clearing color without nuking all formatting when possible
      document.execCommand('foreColor', false, 'inherit');
    } else {
      document.execCommand('foreColor', false, color);
    }
    setColorOpen(false);
    sync();
  };

  return (
    <div
      className={cn(
        'rounded-lg border bg-[var(--input-background)] overflow-hidden',
        'focus-within:ring-2 focus-within:ring-theme-500/30 focus-within:border-theme-500',
        error ? 'border-destructive' : 'border-[var(--border)]',
      )}
    >
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-[var(--border)] bg-[var(--muted)]/40">
        <ToolbarButton label="Bold" onClick={() => run('bold')}>
          <Bold className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Italic" onClick={() => run('italic')}>
          <Italic className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Underline" onClick={() => run('underline')}>
          <Underline className="w-3.5 h-3.5" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton label="Paragraph" onClick={() => formatBlock('p')}>
          <Pilcrow className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Heading 1" onClick={() => formatBlock('h1')}>
          <Heading1 className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Heading 2" onClick={() => formatBlock('h2')}>
          <Heading2 className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Heading 3" onClick={() => formatBlock('h3')}>
          <Heading3 className="w-3.5 h-3.5" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton label="Bullet list" onClick={() => run('insertUnorderedList')}>
          <List className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Numbered list" onClick={() => run('insertOrderedList')}>
          <ListOrdered className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Link" onClick={insertLink}>
          <Link2 className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Insert table" onClick={insertTable}>
          <Table className="w-3.5 h-3.5" />
        </ToolbarButton>

        <ToolbarDivider />

        <div className="relative">
          <ToolbarButton label="Text color" onClick={() => setColorOpen((o) => !o)}>
            <Palette className="w-3.5 h-3.5" />
          </ToolbarButton>
          {colorOpen && (
            <div className="absolute left-0 top-full z-20 mt-1 w-40 rounded-lg border border-[var(--border)] bg-[var(--card)] p-2 shadow-lg">
              <p className="px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                Text color
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    title={c.label}
                    aria-label={c.label}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyColor(c.value)}
                    className={cn(
                      'h-7 w-7 rounded-md border border-[var(--border)] transition-transform hover:scale-105',
                      !c.value && 'bg-[var(--muted)] text-[10px] font-bold text-[var(--muted-foreground)]',
                    )}
                    style={c.value ? { backgroundColor: c.value } : undefined}
                  >
                    {!c.value ? 'A' : null}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div
        ref={editorRef}
        contentEditable
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        className={cn(
          'rich-text-editor__content w-full px-3 py-3 text-sm text-[var(--foreground)] outline-none',
          'leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5',
          '[&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-[var(--foreground)] [&_h1]:mt-3 [&_h1]:mb-1.5',
          '[&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[var(--foreground)] [&_h2]:mt-2.5 [&_h2]:mb-1',
          '[&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[var(--foreground)] [&_h3]:mt-2 [&_h3]:mb-1',
          '[&_a]:text-theme-500 [&_a]:underline',
          '[&_p]:mb-2 [&_p:last-child]:mb-0',
          '[&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_table]:text-sm',
          '[&_th]:border [&_th]:border-[var(--border)] [&_th]:bg-[var(--muted)]/50 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-semibold',
          '[&_td]:border [&_td]:border-[var(--border)] [&_td]:px-2 [&_td]:py-1.5',
        )}
        style={{ minHeight }}
        onInput={sync}
        onBlur={() => {
          setColorOpen(false);
          sync();
        }}
      />
    </div>
  );
}

function ToolbarDivider() {
  return <span className="mx-1 h-5 w-px bg-[var(--border)]" aria-hidden />;
}

function ToolbarButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="w-8 h-8 rounded-md flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--card)] hover:text-[var(--foreground)] transition-colors"
    >
      {children}
    </button>
  );
}
