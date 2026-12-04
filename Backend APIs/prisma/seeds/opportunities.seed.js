'use strict';

const SAMPLE_OPPORTUNITIES = [
  {
    title: 'Python for Everybody (Free Coursera Audit)',
    category: 'FREE_COURSE',
    summary: 'University of Michigan intro to Python — audit free, pay only if you want the certificate.',
    description: [
      '<h3>What you get</h3>',
      '<p>A beginner-friendly Python track covering variables, loops, files, and web APIs.</p>',
      '<ul>',
      '<li><strong>Self-paced</strong> — finish around your class schedule</li>',
      '<li><strong>Audit mode</strong> — watch lectures at no cost</li>',
      '<li>Great prep for data / automation side projects</li>',
      '</ul>',
      '<p>Recommended for first- and second-year students exploring CS or analytics.</p>',
    ].join(''),
    provider: 'Coursera · University of Michigan',
    externalUrl: 'https://www.coursera.org/specializations/python',
    tags: ['python', 'free', 'online'],
    status: 'ACTIVE',
    isPinned: true,
    sortOrder: 0,
    city: 'Remote',
  },
  {
    title: 'NUST CS Semester Notes — Data Structures',
    category: 'STUDY_NOTES',
    summary: 'Community-shared lecture notes and past paper pointers for CS-200 level courses.',
    description: [
      '<h3>Included topics</h3>',
      '<ol>',
      '<li>Arrays, linked lists, stacks &amp; queues</li>',
      '<li>Trees, heaps, and graph traversals</li>',
      '<li>Sorting &amp; complexity cheatsheet</li>',
      '</ol>',
      '<p>Use these as a <em>revision companion</em> — always cross-check with your official syllabus.</p>',
    ].join(''),
    provider: 'CiaoNest student community',
    tags: ['nust', 'cs', 'exam-prep'],
    status: 'ACTIVE',
    isPinned: true,
    sortOrder: 1,
    universitySlug: 'nust',
    city: 'Islamabad',
  },
  {
    title: 'HEC Need-Based Scholarship (2026 cycle)',
    category: 'SCHOLARSHIP',
    summary: 'Government-funded support for undergraduate students with demonstrated financial need.',
    description: [
      '<h3>Eligibility snapshot</h3>',
      '<ul>',
      '<li>Enrolled in an HEC-recognised degree programme</li>',
      '<li>Household income below published threshold</li>',
      '<li>Maintain required CGPA each semester</li>',
      '</ul>',
      '<p>Deadlines vary by university — confirm dates with your campus financial aid office.</p>',
    ].join(''),
    provider: 'Higher Education Commission (Pakistan)',
    externalUrl: 'https://www.hec.gov.pk',
    tags: ['scholarship', 'financial-aid'],
    status: 'ACTIVE',
    isPinned: false,
    sortOrder: 2,
    city: 'Pakistan',
  },
  {
    title: 'Resume & LinkedIn Clinic — Live Webinar',
    category: 'WORKSHOP',
    summary: '90-minute session on CV structure, ATS-friendly formatting, and LinkedIn headlines for fresh grads.',
    description: [
      '<h3>Agenda</h3>',
      '<p><strong>Part 1:</strong> One-page resume rules for internships</p>',
      '<p><strong>Part 2:</strong> LinkedIn about section &amp; project bullets</p>',
      '<p><strong>Q&amp;A:</strong> Bring your draft for quick feedback</p>',
    ].join(''),
    provider: 'CiaoNest Careers',
    externalUrl: 'https://www.linkedin.com',
    tags: ['career', 'webinar'],
    status: 'ACTIVE',
    isPinned: false,
    sortOrder: 3,
    city: 'Online',
    startsAtDays: 7,
    expiresAtDays: 30,
  },
  {
    title: 'Google Summer of Engineering Fellowship (Info)',
    category: 'INTERNSHIP',
    summary: 'Paid summer internship programme — bookmark early and track official announcements.',
    description: [
      '<p>Not a CiaoNest application — this card links to the <strong>official programme page</strong>.</p>',
      '<ul>',
      '<li>Typically opens Q4 for the following summer</li>',
      '<li>Open-source project matching</li>',
      '<li>Stipend paid in USD</li>',
      '</ul>',
    ].join(''),
    provider: 'Google Open Source',
    externalUrl: 'https://summerofcode.withgoogle.com',
    tags: ['internship', 'global'],
    status: 'ACTIVE',
    isPinned: false,
    sortOrder: 4,
    city: 'Remote',
  },
  {
    title: 'Notion for Students — Free Pro Plan',
    category: 'TOOL',
    summary: 'Organise lectures, assignments, and group projects with Notion\'s education plan.',
    description: [
      '<p>Sign up with your <strong>.edu.pk</strong> or university email to unlock premium features.</p>',
      '<p>Popular templates: semester planner, job application tracker, hostel expense split.</p>',
    ].join(''),
    provider: 'Notion',
    externalUrl: 'https://www.notion.so/product/notion-for-education',
    tags: ['productivity', 'free'],
    status: 'ACTIVE',
    isPinned: false,
    sortOrder: 5,
    city: 'Remote',
  },
  {
    title: 'Draft: Local hackathon listing (unpublished)',
    category: 'GENERAL',
    summary: 'Placeholder draft for admin testing — should not appear to students.',
    description: '<p>Internal draft only.</p>',
    provider: 'CiaoNest',
    status: 'DRAFT',
    isPinned: false,
    sortOrder: 99,
    city: 'Lahore',
  },
];

/**
 * Demo student opportunities for dashboard testing.
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedOpportunities(prisma) {
  const admin = await prisma.user.findUnique({ where: { email: 'admin@ciaonest.com' } });
  const student = await prisma.user.findUnique({ where: { email: 'student@ciaonest.com' } });

  if (!admin) {
    console.log('  ↷ Skipping opportunities seed — admin user missing');
    return;
  }

  const universities = await prisma.university.findMany({
    select: { id: true, slug: true },
  });
  const uniBySlug = Object.fromEntries(universities.map((u) => [u.slug, u.id]));

  let created = 0;

  for (const sample of SAMPLE_OPPORTUNITIES) {
    const exists = await prisma.studentOpportunity.findFirst({
      where: { title: sample.title },
    });
    if (exists) continue;

    const startsAt = sample.startsAtDays
      ? new Date(Date.now() + sample.startsAtDays * 86400000)
      : null;
    const expiresAt = sample.expiresAtDays
      ? new Date(Date.now() + sample.expiresAtDays * 86400000)
      : null;

    await prisma.studentOpportunity.create({
      data: {
        title: sample.title,
        category: sample.category,
        summary: sample.summary,
        description: sample.description,
        provider: sample.provider ?? null,
        externalUrl: sample.externalUrl ?? null,
        tags: sample.tags ?? [],
        status: sample.status,
        isPinned: sample.isPinned ?? false,
        sortOrder: sample.sortOrder ?? 0,
        city: sample.city ?? null,
        universityId: sample.universitySlug ? (uniBySlug[sample.universitySlug] ?? null) : null,
        startsAt,
        expiresAt,
        createdById: admin.id,
      },
    });
    created += 1;
  }

  if (created > 0) {
    console.log(`  ✔ Demo opportunities created (${created})`);
  } else {
    console.log('  ↷ Demo opportunities already present');
  }

  // One saved opportunity for the demo student
  if (student) {
    const firstActive = await prisma.studentOpportunity.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { sortOrder: 'asc' },
    });
    if (firstActive) {
      const saved = await prisma.savedOpportunity.findUnique({
        where: {
          studentId_opportunityId: {
            studentId: student.id,
            opportunityId: firstActive.id,
          },
        },
      });
      if (!saved) {
        await prisma.savedOpportunity.create({
          data: { studentId: student.id, opportunityId: firstActive.id },
        });
        console.log('  ✔ Demo saved opportunity for student');
      }
    }
  }

  // One pending student submission for admin queue testing
  if (student) {
    const subExists = await prisma.opportunitySubmission.findFirst({
      where: { title: 'Free GRE vocab flashcards (Anki deck)' },
    });
    if (!subExists) {
      await prisma.opportunitySubmission.create({
        data: {
          studentId: student.id,
          title: 'Free GRE vocab flashcards (Anki deck)',
          category: 'STUDY_NOTES',
          summary: 'Shared Anki deck with 1,200 high-frequency GRE words and example sentences.',
          description: '<p>Student-suggested resource pending admin review.</p>',
          externalUrl: 'https://apps.ankiweb.net',
          status: 'PENDING',
        },
      });
      console.log('  ✔ Demo opportunity submission (pending)');
    }
  }
}

module.exports = { seedOpportunities };
