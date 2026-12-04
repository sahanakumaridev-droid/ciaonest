import { useEffect, useRef } from 'react';
import { Bold, Italic, List, ListOrdered, Heading2 } from 'lucide-react';
import { cn } from '../../lib/utils';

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
  placeholder = 'Describe the property…',
  error = false,
  minHeight = '160px',
}) {
  const editorRef = useRef(null);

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
        <ToolbarButton label="Heading" onClick={() => run('formatBlock', 'h3')}>
          <Heading2 className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Bullet list" onClick={() => run('insertUnorderedList')}>
          <List className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton label="Numbered list" onClick={() => run('insertOrderedList')}>
          <ListOrdered className="w-3.5 h-3.5" />
        </ToolbarButton>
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
          '[&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[var(--foreground)] [&_h3]:mt-2 [&_h3]:mb-1',
          '[&_p]:mb-2 [&_p:last-child]:mb-0',
        )}
        style={{ minHeight }}
        onInput={sync}
        onBlur={sync}
      />
    </div>
  );
}

/**
 * @param {{ label: string, onClick: () => void, children: import('react').ReactNode }} props
 */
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
