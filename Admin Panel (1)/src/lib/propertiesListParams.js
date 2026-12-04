import { UI_TO_PROPERTY_TYPE } from './mappers/property.mapper.js';

const UI_STATUS_TO_API = {
  active: 'ACTIVE',
  pending: 'PENDING',
  rejected: 'REJECTED',
  archived: 'ARCHIVED',
  reported: 'REPORTED',
  draft: 'DRAFT',
};

/**
 * Map table filter state to GET /properties query params.
 *
 * @param {object} apiFilters - route-level status / isFeatured
 * @param {object} filterValues - useTableState filter values
 * @param {string} search
 */
export function buildPropertiesListParams(apiFilters, filterValues, search) {
  const params = { ...apiFilters };
  const q = search?.trim();
  if (q) params.search = q;
  if (filterValues.city) params.city = filterValues.city;
  if (filterValues.type) {
    const apiType = UI_TO_PROPERTY_TYPE[filterValues.type];
    if (apiType) params.propertyType = apiType;
  }
  if (filterValues.submittedFrom) params.submittedFrom = filterValues.submittedFrom;
  if (filterValues.submittedTo) params.submittedTo = filterValues.submittedTo;

  if (!apiFilters.status && filterValues.status) {
    if (filterValues.status === 'featured') {
      params.isFeatured = 'true';
      params.status = 'ACTIVE';
    } else if (UI_STATUS_TO_API[filterValues.status]) {
      params.status = UI_STATUS_TO_API[filterValues.status];
    }
  }

  return params;
}
