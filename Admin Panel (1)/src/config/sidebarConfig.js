import {
  Users, UserCheck, UserX, FileText, ShieldAlert,
  Home, Clock, CheckCircle, XCircle, Archive, Star, StarHalf, Flag,
  MessageSquare, Briefcase, Tag, Building2, Calendar,
  AlertCircle, Eye, BookOpen, PlusCircle, BarChart2,
  List, FileBadge, Upload, MapPin, GraduationCap, Inbox, Mail, Sparkles
} from 'lucide-react';

export const MODULE_SIDEBARS = {
  students: [
    { to: '/students',             icon: List,          label: 'All Students'       },
    { to: '/students/pending',     icon: Clock,         label: 'Pending Accounts'   },
    { to: '/students/suspended',   icon: UserX,         label: 'Suspended'          },
    { to: '/students/inquiries',   icon: MessageSquare, label: 'Inquiries / Leads'  },
    { to: '/students/bookings',    icon: Calendar,      label: 'Viewings / Bookings'},
    { to: '/students/saved',       icon: BookOpen,      label: 'Saved Properties'   },
  ],

  landlords: [
    { to: '/landlords',              icon: List,         label: 'All Landlords'         },
    { to: '/landlords/verification', icon: FileBadge,    label: 'Pending Verification'  },
    { to: '/landlords/verified',     icon: UserCheck,    label: 'Verified'              },
    { to: '/landlords/rejected',     icon: UserX,        label: 'Rejected / Suspended'  },
    { to: '/landlords/documents',    icon: Upload,       label: 'CNIC Documents'        },
  ],

  properties: [
    { to: '/properties',               icon: List,           label: 'All Listings'      },
    { to: '/properties/pending',       icon: Clock,          label: 'Pending Approval'  },
    { to: '/properties/active',        icon: CheckCircle,    label: 'Active'            },
    { to: '/properties/rejected',      icon: XCircle,        label: 'Rejected'          },
    { to: '/properties/archived',      icon: Archive,        label: 'Archived'          },
    { to: '/properties/featured',      icon: Star,           label: 'Featured'          },
    { to: '/properties/report-review', icon: Eye,            label: 'Report Review'     },
    { to: '/properties/reported',      icon: Flag,           label: 'Reported'          },
    { to: '/properties/reviews',       icon: Star,           label: 'All Reviews'       },
    { to: '/properties/reviews/flagged', icon: StarHalf,     label: 'Flagged Reviews'   },
  ],

  complaints: [
    { to: '/complaints',              icon: List,         label: 'All Complaints'      },
    { to: '/complaints/pending',      icon: Clock,        label: 'Pending'             },
    { to: '/complaints/under-review', icon: Eye,          label: 'Under Review'        },
    { to: '/complaints/awaiting',     icon: AlertCircle,  label: 'Awaiting Response'   },
    { to: '/complaints/resolved',     icon: CheckCircle,  label: 'Resolved'            },
    { to: '/complaints/rejected',     icon: XCircle,      label: 'Rejected'            },
  ],

  jobs: [
    { to: '/jobs',               icon: List,       label: 'All Jobs'     },
    { to: '/jobs/active',        icon: Briefcase,  label: 'Active'       },
    { to: '/jobs/expired',       icon: Archive,    label: 'Expired'      },
    { to: '/jobs/applications',  icon: FileText,   label: 'Applications' },
    { to: '/jobs/create',        icon: PlusCircle, label: 'Create Job'   },
  ],

  opportunities: [
    { to: '/opportunities',              icon: List,       label: 'All Opportunities' },
    { to: '/opportunities/active',       icon: Sparkles,   label: 'Active'            },
    { to: '/opportunities/draft',        icon: Clock,      label: 'Drafts'            },
    { to: '/opportunities/create',       icon: PlusCircle, label: 'Create'            },
  ],

  blogs: [
    { to: '/blogs',          icon: List,        label: 'All Posts'  },
    { to: '/blogs/active',   icon: CheckCircle, label: 'Active'     },
    { to: '/blogs/featured', icon: Star,        label: 'Featured'   },
    { to: '/blogs/draft',    icon: Clock,       label: 'Drafts'     },
    { to: '/blogs/create',   icon: PlusCircle,  label: 'Create Post'},
  ],

  coupons: [
    { to: '/coupons',           icon: List,       label: 'All Coupons'   },
    { to: '/coupons/active',    icon: CheckCircle, label: 'Active'       },
    { to: '/coupons/expired',   icon: Archive,    label: 'Expired'       },
    { to: '/coupons/create',    icon: PlusCircle, label: 'Create Coupon' },
  ],

  reference: [
    { to: '/reference/cities',        icon: MapPin,         label: 'Cities'       },
    { to: '/reference/universities',  icon: GraduationCap,  label: 'Universities' },
    { to: '/reference/testimonials',  icon: Star,           label: 'Reviews'      },
  ],

  seo: [
    { to: '/seo',         icon: List,       label: 'Student pages' },
    { to: '/seo/create',  icon: PlusCircle, label: 'Add page SEO' },
  ],

  inquiries: [
    { to: '/inquiries',              icon: List,         label: 'All inquiries'       },
    { to: '/inquiries/new',          icon: Inbox,        label: 'New'                 },
    { to: '/inquiries/read',         icon: Mail,         label: 'Read'                },
    { to: '/inquiries/archived',     icon: Archive,      label: 'Archived'            },
    { to: '/inquiries/contact',      icon: MessageSquare, label: 'Contact form'       },
    { to: '/inquiries/applications', icon: FileText,   label: 'Program applications' },
  ],
};
