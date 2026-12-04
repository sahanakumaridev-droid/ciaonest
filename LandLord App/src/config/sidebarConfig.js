import {
  LayoutDashboard,
  Building2,
  UserPlus,
  CalendarDays,
  MessageSquare,
  BedDouble,
  Star,
  AlertTriangle,
  ShieldCheck,
  Wallet,
  Settings,
  List,
  Clock,
  CheckCircle,
  XCircle,
  Archive,
  FileEdit,
  PlusCircle,
  Phone,
  CheckCheck,
  Home,
  Reply,
  Upload,
} from 'lucide-react';

const LISTINGS_CHILDREN = [
  { to: '/listings',          icon: List,         label: 'All Listings'      },
  { to: '/listings/draft',    icon: FileEdit,     label: 'Draft'             },
  { to: '/listings/pending',  icon: Clock,        label: 'Pending Approval' },
  { to: '/listings/active',   icon: CheckCircle,  label: 'Active'            },
  { to: '/listings/rejected', icon: XCircle,      label: 'Rejected'          },
  { to: '/listings/archived', icon: Archive,      label: 'Archived'          },
  { to: '/listings/create',   icon: PlusCircle,   label: 'Create Listing'    },
];

const LEADS_CHILDREN = [
  { to: '/leads',           icon: List,       label: 'All Engagement' },
  { to: '/leads/new',       icon: UserPlus,   label: 'New'            },
  { to: '/leads/contacted', icon: Phone,      label: 'Contacted'      },
  { to: '/leads/closed',    icon: CheckCheck, label: 'Closed'         },
];

const BOOKINGS_CHILDREN = [
  { to: '/bookings',           icon: List,         label: 'All Bookings'       },
  { to: '/bookings/inquiries', icon: UserPlus,     label: 'New Inquiries'      },
  { to: '/bookings/scheduled', icon: CalendarDays, label: 'Scheduled Viewings' },
  { to: '/bookings/completed', icon: CheckCircle,  label: 'Completed'          },
  { to: '/bookings/booked',    icon: Home,         label: 'Booked'             },
  { to: '/bookings/cancelled', icon: XCircle,      label: 'Cancelled'          },
];

const VACANCY_CHILDREN = [
  { to: '/vacancy',             icon: BedDouble,       label: 'All Properties'   },
  { to: '/vacancy/almost-full', icon: AlertTriangle, label: 'Almost Full'    },
  { to: '/vacancy/full',        icon: CheckCircle,   label: 'Fully Occupied' },
];

const REVIEWS_CHILDREN = [
  { to: '/reviews',            icon: List,  label: 'All Reviews'  },
  { to: '/reviews/unanswered', icon: Star,  label: 'Needs Reply'  },
  { to: '/reviews/replied',    icon: Reply, label: 'Replied'        },
];

const COMPLAINTS_CHILDREN = [
  { to: '/complaints',              icon: List,          label: 'All Complaints'      },
  { to: '/complaints/awaiting',     icon: AlertTriangle, label: 'Awaiting Response' },
  { to: '/complaints/under-review', icon: Clock,         label: 'Under Review'        },
  { to: '/complaints/resolved',     icon: CheckCircle,   label: 'Resolved'            },
];

const VERIFICATION_CHILDREN = [
  { to: '/verification',           icon: ShieldCheck, label: 'Status'           },
  { to: '/verification/documents', icon: Upload,      label: 'Complete Profile' },
];

/** @deprecated Use APP_SIDEBAR — kept for any legacy imports */
export const MODULE_SIDEBARS = {
  listings: LISTINGS_CHILDREN,
  leads: LEADS_CHILDREN,
  bookings: BOOKINGS_CHILDREN,
  vacancy: VACANCY_CHILDREN,
  reviews: REVIEWS_CHILDREN,
  complaints: COMPLAINTS_CHILDREN,
  verification: VERIFICATION_CHILDREN,
};

/**
 * Single app sidebar — top-level links and grouped sub-routes.
 * @type {Array<
 *   | { type: 'link', to: string, icon: import('lucide-react').LucideIcon, label: string, badgeKey?: string, exact?: boolean }
 *   | { type: 'group', key: string, icon: import('lucide-react').LucideIcon, label: string, badgeKey?: string, children: typeof LISTINGS_CHILDREN }
 * >}
 */
export const APP_SIDEBAR = [
  { type: 'link', to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { type: 'group', key: 'listings', icon: Building2, label: 'Listings', children: LISTINGS_CHILDREN },
  { type: 'group', key: 'leads', icon: UserPlus, label: 'Engagement', badgeKey: 'leads', children: LEADS_CHILDREN },
  { type: 'group', key: 'bookings', icon: CalendarDays, label: 'Bookings', badgeKey: 'bookings', children: BOOKINGS_CHILDREN },
  { type: 'link', to: '/messages', icon: MessageSquare, label: 'Messages', badgeKey: 'messages' },
  { type: 'group', key: 'vacancy', icon: BedDouble, label: 'Vacancy', children: VACANCY_CHILDREN },
  { type: 'group', key: 'reviews', icon: Star, label: 'Reviews', badgeKey: 'reviews', children: REVIEWS_CHILDREN },
  { type: 'group', key: 'complaints', icon: AlertTriangle, label: 'Complaints', badgeKey: 'complaints', children: COMPLAINTS_CHILDREN },
  { type: 'group', key: 'verification', icon: ShieldCheck, label: 'Verification', children: VERIFICATION_CHILDREN },
  { type: 'link', to: '/ledger', icon: Wallet, label: 'My Ledger' },
  { type: 'link', to: '/settings', icon: Settings, label: 'Settings' },
];
