export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
  students: {
    me: ['students', 'me'],
  },
  referrals: {
    me: ['referrals', 'me'],
  },
  jobs: {
    all: ['jobs'],
    list: (filters) => ['jobs', 'list', filters],
    applications: ['jobs', 'applications', 'me'],
  },
  opportunities: {
    all: ['opportunities'],
    list: (filters) => ['opportunities', 'list', filters],
    detail: (id) => ['opportunities', 'detail', id],
    saved: ['opportunities', 'saved'],
    submissions: ['opportunities', 'submissions', 'me'],
  },
  blogs: {
    all: ['blogs'],
    list: (filters) => ['blogs', 'list', filters],
    detail: (slug) => ['blogs', 'detail', slug],
  },
  complaints: {
    list: (filters) => ['complaints', 'list', filters],
  },
  reviews: {
    list: (filters) => ['reviews', 'list', filters],
  },
  properties: {
    all: ['properties'],
    list: (filters) => ['properties', 'list', filters],
    detail: (id) => ['properties', 'detail', id],
    saved: ['properties', 'saved'],
  },
  cities: {
    all: ['cities'],
    list: (filters) => ['cities', 'list', filters],
  },
  areas: {
    list: (filters) => ['areas', 'list', filters],
  },
  universities: {
    all: ['universities'],
    list: (filters) => ['universities', 'list', filters],
  },
  reference: {
    homeAreas: ['reference', 'home', 'areas'],
    heroAreas: ['reference', 'hero', 'areas'],
  },
  homeTestimonials: {
    all: ['home-testimonials'],
    list: (filters) => ['home-testimonials', 'list', filters],
  },
  messages: {
    all: ['messages'],
    threads: (scope = 'inbox', filters = {}) => ['messages', 'threads', scope, filters],
    thread: (id) => ['messages', 'thread', id],
  },
  bookings: {
    all: ['bookings'],
    list: (filters) => ['bookings', 'list', filters],
  },
  notifications: {
    all: ['notifications'],
    list: (filters = {}) => ['notifications', 'list', filters],
    unread: ['notifications', 'unread-count'],
  },
};

export default queryKeys;
