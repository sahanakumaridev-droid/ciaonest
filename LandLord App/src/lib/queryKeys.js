/**
 * Central TanStack Query keys — keeps cache invalidation predictable.
 * Pattern: [domain, scope, ...params]
 */

export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
  landlords: {
    me: ['landlords', 'me'],
    dashboard: ['landlords', 'dashboard'],
    navBadges: ['landlords', 'nav-badges'],
  },
  properties: {
    all: ['properties'],
    list: (filters) => ['properties', 'list', filters],
    detail: (id) => ['properties', 'detail', id],
    analytics: (id, days) => ['properties', 'analytics', id, days],
  },
  leads: {
    all: ['leads'],
    list: (filters) => ['leads', 'list', filters],
  },
  bookings: {
    all: ['bookings'],
    list: (filters) => ['bookings', 'list', filters],
  },
  messages: {
    all: ['messages'],
    threads: (scope = 'inbox', filters = {}) => ['messages', 'threads', scope, filters],
    thread: (id) => ['messages', 'thread', id],
  },
  reviews: {
    all: ['reviews'],
    list: (filters) => ['reviews', 'list', filters],
  },
  complaints: {
    all: ['complaints'],
    list: (filters) => ['complaints', 'list', filters],
    detail: (id) => ['complaints', 'detail', id],
  },
  notifications: {
    all: ['notifications'],
    list: (filters) => ['notifications', 'list', filters],
    unreadCount: ['notifications', 'unread-count'],
  },
  cities: {
    all: ['cities'],
    list: (filters) => ['cities', 'list', filters],
  },
  areas: {
    all: ['areas'],
    list: (filters) => ['areas', 'list', filters],
  },
  universities: {
    all: ['universities'],
    list: (filters) => ['universities', 'list', filters],
  },
  geocode: {
    addresses: (filters) => ['geocode', 'addresses', filters],
  },
  ledger: {
    me: ['ledger', 'me'],
    myPayments: ['ledger', 'my-payments'],
    bankDetails: ['ledger', 'bank-details'],
  },
};

export default queryKeys;
