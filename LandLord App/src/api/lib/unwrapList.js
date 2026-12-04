/**
 * Unwrap list API responses — flat array (paginated=false) or paginated envelope.
 */

import ResponseTraits from '../../lib/traits/response.traits.js';

/**
 * @param {unknown} body
 * @returns {{ items: object[], meta: object|null }}
 */
export function unwrapList(body) {
  if (body && typeof body === 'object' && body.success === true && Array.isArray(body.data) && !body.meta) {
    return { items: body.data, meta: null };
  }
  const paginated = ResponseTraits.unwrapPaginated(body);
  return { items: paginated.items, meta: paginated.meta };
}

export default unwrapList;
