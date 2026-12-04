'use strict';

function serializeJob(job, options = {}) {
  if (!job) return null;

  const row = {
    id: job.id,
    title: job.title,
    company: job.company,
    description: job.description,
    requirements: job.requirements,
    jobType: job.jobType,
    city: job.city,
    universityId: job.universityId,
    stipend: job.stipend,
    status: job.status,
    deadline: job.deadline,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
    university: job.university ?? null,
  };

  if (options.includeApplicationCount) {
    row.applicationCount = job._count?.applications ?? 0;
  }

  return row;
}

function serializeJobApplication(app) {
  if (!app) return null;

  return {
    id: app.id,
    jobId: app.jobId,
    studentId: app.studentId,
    applicantName: app.applicantName,
    applicantEmail: app.applicantEmail,
    applicantPhone: app.applicantPhone,
    status: app.status,
    coverNote: app.coverNote,
    resumeUrl: app.resumeUrl,
    appliedAt: app.appliedAt,
    updatedAt: app.updatedAt,
    job: app.job ? serializeJob(app.job) : null,
    student: app.student
      ? {
          id: app.student.id,
          email: app.student.email,
          fullName: app.student.studentProfile?.fullName ?? app.applicantName ?? null,
          phone: app.student.studentProfile?.phone ?? app.applicantPhone ?? null,
        }
      : null,
  };
}

module.exports = { serializeJob, serializeJobApplication };
