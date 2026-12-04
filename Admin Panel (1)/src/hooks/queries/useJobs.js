import { useQuery } from '@tanstack/react-query';
import jobsService from '../../api/services/jobs.service.js';
import { mapJobRow, mapJobApplicationRow } from '../../lib/mappers/job.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useJobsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.jobs.list(apiFilters),
    queryFn: async () => {
      const { items } = await jobsService.listJobs(apiFilters);
      return items.map(mapJobRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} id
 * @param {{ enabled?: boolean }} [options]
 */
export function useJobDetail(id, options = {}) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(id),
    queryFn: async () => {
      const job = await jobsService.getJob(id);
      return mapJobRow(job);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

/**
 * @param {object} [apiFilters]
 */
export function useJobApplicationsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.jobs.applications(apiFilters),
    queryFn: async () => {
      const { items } = await jobsService.listJobApplications(apiFilters);
      return items.map(mapJobApplicationRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useJobsList;
