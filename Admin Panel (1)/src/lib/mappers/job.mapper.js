/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

export const JOB_TYPE_LABELS = {
  INTERNSHIP: 'Internship',
  PART_TIME: 'Part-time',
  FULL_TIME: 'Full Time',
  CONTRACT_BASE: 'Contract-based',
  SCHOLARSHIP: 'Scholarship',
  CAMPUS_JOB: 'Campus Job',
};

export const UI_TO_JOB_TYPE = Object.fromEntries(
  Object.entries(JOB_TYPE_LABELS).map(([api, ui]) => [ui, api]),
);

const STATUS_TO_UI = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  DRAFT: 'draft',
  CLOSED: 'closed',
};

const APP_STATUS_TO_UI = {
  NEW: 'new',
  SHORTLISTED: 'shortlisted',
  REJECTED: 'rejected',
  HIRED: 'hired',
};

/**
 * @param {object|null} job
 */
export function mapJobRow(job) {
  if (!job) return null;

  return {
    id: job.id,
    title: job.title,
    company: job.company,
    type: JOB_TYPE_LABELS[job.jobType] ?? job.jobType,
    jobType: job.jobType,
    university: job.university?.shortName ?? job.university?.name ?? 'All universities',
    universityId: job.universityId,
    city: job.city ?? '—',
    applications: job.applicationCount ?? 0,
    deadline: formatDate(job.deadline),
    deadlineRaw: job.deadline,
    status: STATUS_TO_UI[job.status] ?? job.status?.toLowerCase?.(),
    statusRaw: job.status,
    posted: formatDate(job.createdAt),
    stipend: job.stipend ?? '—',
    description: job.description,
    requirements: job.requirements,
    _raw: job,
  };
}

/**
 * @param {object|null} app
 */
export function mapJobApplicationRow(app) {
  if (!app) return null;

  const student = app.student ?? {};
  const job = app.job ?? {};

  return {
    id: app.id,
    jobId: app.jobId,
    jobTitle: job.title ?? '—',
    applicant: app.applicantName ?? student.fullName ?? student.email ?? '—',
    studentEmail: app.applicantEmail ?? student.email ?? '',
    university: job.university?.shortName ?? job.university?.name ?? '—',
    status: APP_STATUS_TO_UI[app.status] ?? app.status?.toLowerCase?.(),
    statusRaw: app.status,
    applied: formatDate(app.appliedAt),
    coverNote: app.coverNote,
    resumeUrl: app.resumeUrl,
    _raw: app,
  };
}

export default mapJobRow;
