export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
  admin: {
    dashboard: ['admin', 'dashboard'],
  },
  students: {
    all: ['students'],
    list: (filters) => ['students', 'list', filters],
    detail: (id) => ['students', 'detail', id],
  },
  leads: {
    all: ['leads'],
    list: (filters) => ['leads', 'list', filters],
  },
  landlords: {
    all: ['landlords'],
    list: (filters) => ['landlords', 'list', filters],
    detail: (id) => ['landlords', 'detail', id],
  },
  properties: {
    all: ['properties'],
    list: (filters) => ['properties', 'list', filters],
    detail: (id) => ['properties', 'detail', id],
    reportQueue: ['properties', 'report-queue'],
  },
  complaints: {
    all: ['complaints'],
    list: (filters) => ['complaints', 'list', filters],
    detail: (id) => ['complaints', 'detail', id],
  },
  reviews: {
    all: ['reviews'],
    list: (filters) => ['reviews', 'list', filters],
    detail: (id) => ['reviews', 'detail', id],
  },
  bookings: {
    all: ['bookings'],
    list: (filters) => ['bookings', 'list', filters],
  },
  jobs: {
    all: ['jobs'],
    list: (filters) => ['jobs', 'list', filters],
    detail: (id) => ['jobs', 'detail', id],
    applications: (filters) => ['jobs', 'applications', filters],
  },
  opportunities: {
    all: ['opportunities'],
    list: (filters) => ['opportunities', 'list', filters],
    detail: (id) => ['opportunities', 'detail', id],
  },
  blogs: {
    all: ['blogs'],
    list: (filters) => ['blogs', 'list', filters],
    detail: (id) => ['blogs', 'detail', id],
  },
  coupons: {
    all: ['coupons'],
    list: (filters) => ['coupons', 'list', filters],
    detail: (id) => ['coupons', 'detail', id],
  },
  universities: {
    all: ['universities'],
    list: (filters) => ['universities', 'list', filters],
    detail: (id) => ['universities', 'detail', id],
  },
  cities: {
    all: ['cities'],
    list: (filters) => ['cities', 'list', filters],
    detail: (id) => ['cities', 'detail', id],
  },
  areas: {
    all: ['areas'],
    list: (filters) => ['areas', 'list', filters],
    detail: (id) => ['areas', 'detail', id],
  },
  homeTestimonials: {
    all: ['home-testimonials'],
    list: (filters) => ['home-testimonials', 'list', filters],
    detail: (id) => ['home-testimonials', 'detail', id],
  },
  messages: {
    all: ['messages'],
    list: (filters) => ['messages', 'list', filters],
    thread: (id) => ['messages', 'thread', id],
  },
  referrals: {
    all: ['referrals'],
    list: (filters) => ['referrals', 'list', filters],
  },
  notifications: {
    all: ['notifications'],
    list: () => ['notifications', 'list'],
    unread: () => ['notifications', 'unread'],
  },
  seoPages: {
    all: ['seo-pages'],
    list: (filters) => ['seo-pages', 'list', filters],
    detail: (id) => ['seo-pages', 'detail', id],
  },
  siteInquiries: {
    all: ['site-inquiries'],
    list: (filters) => ['site-inquiries', 'list', filters],
    detail: (id) => ['site-inquiries', 'detail', id],
  },
  ledger: {
    all: ['ledger'],
    list: (filters) => ['ledger', 'list', filters],
    eligible: ['ledger', 'eligible'],
    payments: (id) => ['ledger', 'payments', id],
    pendingProofs: ['ledger', 'pending-proofs'],
  },
};

export default queryKeys;
