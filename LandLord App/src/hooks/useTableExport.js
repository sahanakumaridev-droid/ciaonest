import { useCallback } from 'react';
import { toast } from 'sonner';
import { exportTableData } from '../lib/exportTable';

/**
 * @param {Array<{ key: string, label: string, exportValue?: (row: object) => string }>} columns
 * @param {object[]} data
 * @param {string} [basename]
 */
export function useTableExport(columns, data, basename = 'ciaonest-export') {
  return useCallback(
    (format) => {
      if (!data?.length) {
        toast.error('Nothing to export');
        return;
      }
      const result = exportTableData(columns, data, format, basename);
      if (result.ok) {
        toast.success(`Downloaded ${format === 'excel' ? 'Excel' : format.toUpperCase()} file`);
      } else {
        toast.error(result.message ?? 'Export failed');
      }
    },
    [columns, data, basename],
  );
}

export default useTableExport;
