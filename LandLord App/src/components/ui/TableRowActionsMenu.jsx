import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Loader2, MoreVertical } from 'lucide-react';
import { cn } from '../../lib/utils';

const triggerClassName =
  'w-7 h-7 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-theme-500/40 disabled:opacity-50 disabled:pointer-events-none';

const contentClassName =
  'z-[1200] bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl overflow-hidden animate-fade-in p-1 min-w-[11rem]';

/**
 * Row actions menu for DataTable cells. Renders in a portal so it is not clipped by table overflow.
 */
export function TableRowActionsMenu({ children, className, align = 'end', disabled = false }) {
  return (
    <div className="flex justify-end">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild disabled={disabled}>
          <button type="button" className={triggerClassName} aria-label="Row actions" disabled={disabled}>
            {disabled ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MoreVertical className="w-4 h-4" />
            )}
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="bottom"
            align={align}
            sideOffset={4}
            collisionPadding={12}
            className={cn(contentClassName, className)}
          >
            {children}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}

export function TableRowActionItem({ icon: Icon, label, onClick, danger, positive }) {
  return (
    <DropdownMenu.Item
      className={cn(
        'flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg outline-none cursor-pointer select-none',
        danger
          ? 'text-destructive focus:bg-destructive/10 data-[highlighted]:bg-destructive/10'
          : positive
            ? 'text-emerald-600 focus:bg-emerald-500/10 data-[highlighted]:bg-emerald-500/10'
            : 'text-[var(--foreground)] focus:bg-[var(--muted)] data-[highlighted]:bg-[var(--muted)]',
      )}
      onSelect={(e) => {
        e.preventDefault();
        onClick?.();
      }}
    >
      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
      {label}
    </DropdownMenu.Item>
  );
}

export function TableRowActionSeparator() {
  return <DropdownMenu.Separator className="my-1 h-px bg-[var(--border)]" />;
}
