'use strict';

const {
  renderEmailLayout,
  emailParagraph,
  emailAlertBox,
  emailInfoTable,
  emailInfoRow,
  emailMutedText,
  emailMetaLine,
  escapeHtml,
} = require('./layout');

const TTL_MIN = Math.max(1, Math.round(parseInt(process.env.PASSWORD_RESET_TTL_SEC ?? '3600', 10) / 60));

/** @type {Record<string, (data: object) => { subject: string, html: string, text: string }>} */
const EMAIL_TEMPLATES = {
  PASSWORD_RESET(data) {
    const { resetUrl, role } = data;
    const roleLabel = role === 'LANDLORD' ? 'landlord' : role === 'ADMIN' ? 'admin' : 'student';
    const subject = 'Reset your CiaoNest password';
    const bodyHtml = [
      emailParagraph(`We received a request to reset the password for your CiaoNest ${roleLabel} account.`),
      emailParagraph(`Click the button below to choose a new password. This link expires in <strong>${TTL_MIN} minute${TTL_MIN === 1 ? '' : 's'}</strong>.`),
      emailMutedText(`Or copy this link: ${resetUrl}`),
    ].join('');
    const text = [
      'Reset your CiaoNest password',
      '',
      `We received a request to reset the password for your ${roleLabel} account.`,
      '',
      `Open this link (expires in ${TTL_MIN} minutes):`,
      resetUrl,
      '',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: 'Use this link to reset your CiaoNest password.',
        title: 'Reset your password',
        bodyHtml,
        cta: { label: 'Reset password', url: resetUrl },
        footerNote: 'If you did not request a password reset, you can ignore this email.',
      }),
      text,
    };
  },

  WELCOME_LANDLORD(data) {
    const rawName = data.fullName ?? '';
    const fullName = escapeHtml(rawName);
    const loginUrl = data.loginUrl;
    const subject = 'Welcome to CiaoNest — Landlord account created';
    const bodyHtml = [
      emailParagraph(`Hi <strong>${fullName}</strong>,`),
      emailParagraph('Your landlord account on CiaoNest has been submitted. Our team will review your CNIC and profile.'),
      emailParagraph('<strong>You cannot sign in until your account is approved.</strong> We will email you as soon as verification is complete.'),
      emailParagraph('<strong>What happens next:</strong>', { last: false }),
      `<ul style="margin:0 0 16px 0;padding-left:20px;line-height:1.8;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <li>Admin reviews your CNIC documents</li>
        <li>You receive an approval email when verified</li>
        <li>Then sign in to add listings and manage your properties</li>
      </ul>`,
    ].join('');
    const text = [
      `Hi ${rawName},`,
      '',
      'Your CiaoNest landlord registration has been submitted.',
      'You cannot sign in until admin approves your account.',
      'We will email you when verification is complete.',
      '',
      `Sign in: ${loginUrl}`,
    ].join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: 'Your CiaoNest landlord account is ready.',
        title: 'Welcome to CiaoNest',
        bodyHtml,
        cta: { label: 'Landlord portal', url: loginUrl },
      }),
      text,
    };
  },

  WELCOME_STUDENT(data) {
    const fullName = escapeHtml(data.fullName);
    const loginUrl = data.loginUrl;
    const subject = 'Welcome to CiaoNest';
    const bodyHtml = [
      emailParagraph(`Hi <strong>${fullName}</strong>,`),
      emailParagraph('Thanks for joining CiaoNest! Browse verified student housing, save favourites, and connect with landlords across Pakistan.'),
      emailParagraph('Complete your profile to get personalised recommendations near your university.', { last: true }),
    ].join('');
    const text = [
      `Hi ${fullName},`,
      '',
      'Welcome to CiaoNest! Browse student housing and connect with landlords.',
      '',
      `Get started: ${loginUrl}`,
    ].join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: 'Start exploring student housing on CiaoNest.',
        title: 'Welcome aboard',
        bodyHtml,
        cta: { label: 'Explore listings', url: loginUrl },
      }),
      text,
    };
  },

  LANDLORD_VERIFICATION_APPROVED(data) {
    const fullName = escapeHtml(data.fullName);
    const dashboardUrl = data.dashboardUrl;
    const subject = 'Your CiaoNest landlord account is verified';
    const bodyHtml = [
      emailParagraph(`Hi <strong>${fullName}</strong>,`),
      emailParagraph('Great news — your landlord verification has been <strong style="color:#15803d;">approved</strong>.'),
      emailParagraph('Your listings are now eligible to go live. Head to your dashboard to publish properties and start receiving student inquiries.', { last: true }),
    ].join('');
    const text = [
      `Hi ${fullName},`,
      '',
      'Your CiaoNest landlord verification has been approved.',
      '',
      `Dashboard: ${dashboardUrl}`,
    ].join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: 'Your landlord verification is approved.',
        title: 'You\'re verified!',
        bodyHtml,
        cta: { label: 'Open dashboard', url: dashboardUrl },
      }),
      text,
    };
  },

  LANDLORD_VERIFICATION_REJECTED(data) {
    const fullName = escapeHtml(data.fullName);
    const reason = escapeHtml(data.reason);
    const profileUrl = data.profileUrl;
    const reasonBlock = reason ? emailAlertBox('Reason', reason) : '';
    const subject = 'Please resubmit your landlord information — CiaoNest';
    const bodyHtml = [
      emailParagraph(`Hi <strong>${fullName}</strong>,`),
      emailParagraph('We reviewed your submitted information and need you to resubmit your CNIC and property documents before we can complete your verification.', { last: !reason }),
      reasonBlock,
    ].join('');
    const text = [
      `Hi ${fullName},`,
      '',
      'Please resubmit your landlord verification information on CiaoNest.',
      reason ? `Reason: ${reason}` : '',
      '',
      `Resubmit here: ${profileUrl}`,
    ].filter(Boolean).join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: 'Resubmit your landlord verification documents.',
        title: 'Resubmit your information',
        bodyHtml,
        cta: { label: 'Resubmit information', url: profileUrl },
        footerNote: 'Need help? Reply to this email or contact support@ciaonest.com.',
      }),
      text,
    };
  },

  LANDLORD_LISTING_STATUS_CHANGED(data) {
    const fullName = escapeHtml(data.fullName);
    const listingTitle = escapeHtml(data.listingTitle);
    const previousStatus = escapeHtml(data.previousStatus ?? '');
    const newStatus = escapeHtml(data.newStatus ?? '');
    const listingUrl = data.listingUrl;
    const subject = data.subject;
    const emailTitle = data.emailTitle;
    const bodyHtml = [
      emailParagraph(`Hi <strong>${fullName}</strong>,`),
      data.messageHtml,
      emailMetaLine(`Status: ${previousStatus} → <strong>${newStatus}</strong>`),
    ].join('');
    const text = [
      `Hi ${data.fullName},`,
      '',
      data.textMessage,
      '',
      `Status: ${data.previousStatus ?? ''} → ${data.newStatus ?? ''}`,
      '',
      `Open listing: ${listingUrl}`,
    ].join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: `${listingTitle} — ${newStatus}`,
        title: emailTitle,
        bodyHtml,
        cta: { label: data.ctaLabel ?? 'Open landlord portal', url: listingUrl },
      }),
      text,
    };
  },

  REFERRAL_INVITE(data) {
    const referrerName = escapeHtml(data.referrerName);
    const signupUrl = data.signupUrl;
    const subject = `${referrerName} invited you to CiaoNest`;
    const bodyHtml = [
      emailParagraph(`<strong>${referrerName}</strong> thinks you'd love CiaoNest — Pakistan's platform for finding verified student housing near your university.`),
      emailParagraph('Create your free account with their referral link and both of you can earn rewards when you sign up.', { last: true }),
    ].join('');
    const text = [
      `${referrerName} invited you to join CiaoNest.`,
      '',
      `Sign up: ${signupUrl}`,
    ].join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: `${referrerName} invited you to find student housing on CiaoNest.`,
        title: 'You\'re invited!',
        bodyHtml,
        cta: { label: 'Accept invitation', url: signupUrl },
      }),
      text,
    };
  },

  ADMIN_NEW_LANDLORD(data) {
    const fullName = escapeHtml(data.fullName);
    const email = escapeHtml(data.email || '—');
    const phone = escapeHtml(data.phone || '—');
    const businessName = escapeHtml(data.businessName);
    const city = escapeHtml(data.city);
    const adminUrl = data.adminUrl;
    const subject = `New landlord registration — ${fullName}`;
    const tableRows = [
      emailInfoRow('Name', fullName, { first: true }),
      emailInfoRow('Email', email),
      emailInfoRow('Phone', phone),
      businessName ? emailInfoRow('Business', businessName) : '',
      city ? emailInfoRow('City', city) : '',
    ].filter(Boolean).join('');
    const bodyHtml = [
      emailParagraph('A new landlord has registered and is awaiting verification review.'),
      emailInfoTable(tableRows),
      emailParagraph('Review their CNIC and profile in the admin panel.', { last: true }),
    ].join('');
    const text = [
      'New landlord registration',
      '',
      `Name: ${fullName}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      businessName ? `Business: ${businessName}` : '',
      city ? `City: ${city}` : '',
      '',
      `Review: ${adminUrl}`,
    ].filter(Boolean).join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: `New landlord ${fullName} registered on CiaoNest.`,
        title: 'New landlord registration',
        bodyHtml,
        cta: { label: 'Review in admin', url: adminUrl },
      }),
      text,
    };
  },

  SITE_INQUIRY_CONFIRMATION(data) {
    const name = escapeHtml(data.name);
    const inquirySubject = escapeHtml(data.subject);
    const type = data.type;
    const subject = 'We received your message — CiaoNest';
    const detail = type === 'PROGRAM_APPLICATION'
      ? 'program application'
      : 'contact inquiry';
    const bodyHtml = [
      emailParagraph(`Hi <strong>${name}</strong>,`),
      emailParagraph(`Thank you for reaching out. We've received your ${detail} and our team will get back to you within 1–2 business days.`),
      inquirySubject
        ? `<p style="margin:0;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;color:#717182;"><strong>Subject:</strong> ${inquirySubject}</p>`
        : '',
    ].join('');
    const text = [
      `Hi ${name},`,
      '',
      `We received your ${detail}. Our team will respond within 1–2 business days.`,
      inquirySubject ? `Subject: ${inquirySubject}` : '',
    ].filter(Boolean).join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: 'Thanks for contacting CiaoNest.',
        title: 'Message received',
        bodyHtml,
        footerNote: 'This is an automated confirmation — please do not reply directly to this email.',
      }),
      text,
    };
  },

  LANDLORD_LEDGER_DUE_REMINDER(data) {
    const fullName = escapeHtml(data.fullName ?? 'Landlord');
    const amount = Number(data.amount ?? 0).toLocaleString('en-PK');
    const dueDate = escapeHtml(data.dueDate);
    const ledgerUrl = data.ledgerUrl;
    const subject = `Platform payment due in 5 days — PKR ${amount}`;
    const bodyHtml = [
      emailParagraph(`Hi ${fullName},`),
      emailParagraph(`Your CiaoNest platform payment of <strong>PKR ${amount}</strong> is due on <strong>${dueDate}</strong> (5 days remaining).`),
      emailParagraph('You can review your ledger and payment history in the landlord portal.', { last: true }),
    ].join('');
    const text = [
      `Hi ${fullName},`,
      '',
      `Your CiaoNest platform payment of PKR ${amount} is due on ${dueDate} (5 days remaining).`,
      '',
      `View ledger: ${ledgerUrl}`,
    ].join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: `Payment of PKR ${amount} due on ${dueDate}`,
        title: 'Payment reminder',
        bodyHtml,
        cta: { label: 'View my ledger', url: ledgerUrl },
      }),
      text,
    };
  },

  ADMIN_SITE_INQUIRY(data) {
    const name = escapeHtml(data.name);
    const email = escapeHtml(data.email);
    const inquirySubject = escapeHtml(data.subject);
    const message = escapeHtml(data.message);
    const type = data.type;
    const adminUrl = data.adminUrl;
    const typeLabel = type === 'PROGRAM_APPLICATION' ? 'Program application' : 'Contact form';
    const subject = `[CiaoNest] New ${typeLabel.toLowerCase()} from ${name}`;
    const tableRows = [
      emailInfoRow('From', `${name} &lt;${email}&gt;`, { first: true }),
      inquirySubject ? emailInfoRow('Subject', inquirySubject) : '',
      emailInfoRow('Message', `<br/>${message}`, { preWrap: true }),
    ].filter(Boolean).join('');
    const bodyHtml = [
      emailParagraph(`A new <strong>${typeLabel.toLowerCase()}</strong> was submitted on the website.`),
      emailInfoTable(tableRows),
    ].join('');
    const text = [
      `New ${typeLabel}`,
      '',
      `From: ${name} <${email}>`,
      inquirySubject ? `Subject: ${inquirySubject}` : '',
      '',
      message,
      '',
      `View in admin: ${adminUrl}`,
    ].filter(Boolean).join('\n');
    return {
      subject,
      html: renderEmailLayout({
        preheader: `New inquiry from ${name}`,
        title: `New ${typeLabel.toLowerCase()}`,
        bodyHtml,
        cta: { label: 'View inquiry', url: adminUrl },
      }),
      text,
    };
  },
};

/**
 * @param {string} type
 * @param {object} data
 */
function renderEmail(type, data) {
  const factory = EMAIL_TEMPLATES[type];
  if (!factory) {
    throw new Error(`Unknown email template type: ${type}`);
  }
  return factory(data);
}

module.exports = { renderEmail, EMAIL_TEMPLATES };
