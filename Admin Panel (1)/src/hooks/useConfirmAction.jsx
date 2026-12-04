import { useCallback, useState } from 'react';
import ConfirmDialog from '../components/forms/ConfirmDialog';

/**
 * Promise-based confirm dialog for table actions.
 *
 * @example
 * const { confirm, ConfirmDialogHost } = useConfirmAction();
 * const ok = await confirm({ title: 'Delete?', variant: 'danger' });
 * if (ok) await deleteRow();
 * return <><Table />{ConfirmDialogHost}</>;
 */
export function useConfirmAction() {
  const [state, setState] = useState(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        setState({
          title: options.title,
          description: options.description,
          confirmLabel: options.confirmLabel ?? 'Confirm',
          cancelLabel: options.cancelLabel ?? 'Cancel',
          variant: options.variant ?? 'default',
          resolve,
        });
      }),
    [],
  );

  const close = useCallback((result) => {
    setState((current) => {
      current?.resolve?.(result);
      return null;
    });
  }, []);

  const ConfirmDialogHost = state ? (
    <ConfirmDialog
      open
      title={state.title}
      description={state.description}
      confirmLabel={state.confirmLabel}
      cancelLabel={state.cancelLabel}
      variant={state.variant}
      onClose={() => close(false)}
      onConfirm={() => close(true)}
    />
  ) : null;

  return { confirm, ConfirmDialogHost };
}

export default useConfirmAction;
