'use strict';

const BRAND = {
  primary: '#A51C30',
  primaryDark: '#741322',
  navy: '#15314A',
  bg: '#f4f4f5',
  card: '#ffffff',
  text: '#1a1a1a',
  muted: '#717182',
  border: '#e4e4e7',
};

const FONT = {
  sans: "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
  logo: "'Jost',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
};

const FONT_HEAD = `
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Jost:wght@600;700&display=swap" rel="stylesheet" />`;

const { getEmailLogoSrc } = require('../email-logo');

function getEmailLogoIconUrl() {
  return getEmailLogoSrc();
}

/** Navbar-style logo: favicon in white tile + Ciao (white) + Nest (brand accent). */
function renderEmailLogoHtml() {
  const iconUrl = getEmailLogoIconUrl();

  return `
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td style="padding-right:10px;vertical-align:middle;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="36" height="36" style="width:36px;height:36px;">
                      <tr>
                        <td align="center" valign="middle" width="36" height="36"
                            style="width:36px;height:36px;background:#ffffff;border-radius:12px;text-align:center;vertical-align:middle;line-height:0;font-size:0;">
                          <img src="${iconUrl}" width="28" height="28" alt="CiaoNest" border="0"
                               style="display:block;margin:0 auto;width:28px;height:28px;max-width:28px;max-height:28px;border:0;line-height:0;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td style="vertical-align:middle;">
                    <span style="font-family:${FONT.logo};font-size:20px;font-weight:700;line-height:1.2;letter-spacing:-0.025em;white-space:nowrap;">
                      <span style="color:#ffffff;">Ciao</span><span style="color:#C93A4E;">Nest</span>
                    </span>
                  </td>
                </tr>
              </table>`;
}

/** @param {unknown} value */
function escapeHtml(value) {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** @param {string} html @param {{ last?: boolean }} [opts] */
function emailParagraph(html, opts = {}) {
  const margin = opts.last ? 'margin:0;' : 'margin:0 0 16px 0;';
  return `<p style="${margin}font-family:${FONT.sans};">${html}</p>`;
}

/** @param {string} html */
function emailMutedText(html) {
  return `<p style="margin:0;font-family:${FONT.sans};font-size:13px;color:${BRAND.muted};word-break:break-all;">${html}</p>`;
}

/** @param {string} html */
function emailMetaLine(html) {
  return `<p style="margin:16px 0 0 0;font-family:${FONT.sans};font-size:13px;color:${BRAND.muted};">${html}</p>`;
}

/**
 * @param {string} label
 * @param {string} htmlContent — already escaped
 * @param {'error'|'warning'} [variant]
 */
function emailAlertBox(label, htmlContent, variant = 'error') {
  const variants = {
    error: { bg: '#fef2f2', border: BRAND.primary },
    warning: { bg: '#fff7ed', border: '#ea580c' },
  };
  const v = variants[variant] ?? variants.error;
  return `<p style="margin:16px 0 0 0;padding:14px 16px;background:${v.bg};border-left:4px solid ${v.border};border-radius:4px;font-size:14px;font-family:${FONT.sans};"><strong>${label}:</strong> ${htmlContent}</p>`;
}

/** @param {string} rowsHtml */
function emailInfoTable(rowsHtml) {
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
             style="margin:8px 0 16px 0;background:#fafafa;border:1px solid ${BRAND.border};border-radius:8px;font-family:${FONT.sans};">
        ${rowsHtml}
      </table>`;
}

/** @param {string} label @param {string} valueHtml */
function emailInfoRow(label, valueHtml, opts = {}) {
  const pad = opts.first ? 'padding:12px 16px;' : 'padding:0 16px 12px 16px;';
  const extra = opts.preWrap ? 'white-space:pre-wrap;' : '';
  return `<tr><td style="${pad}font-size:14px;${extra}"><strong>${label}:</strong> ${valueHtml}</td></tr>`;
}

/**
 * Responsive HTML email shell (table layout for client compatibility).
 *
 * @param {{
 *   preheader?: string,
 *   title: string,
 *   bodyHtml: string,
 *   cta?: { label: string, url: string },
 *   footerNote?: string,
 * }} opts
 */
function renderEmailLayout({ preheader = '', title, bodyHtml, cta, footerNote }) {
  const year = new Date().getFullYear();
  const ctaBlock = cta
    ? `
      <tr>
        <td style="padding:8px 0 28px 0;text-align:center;">
          <a href="${cta.url}" target="_blank" rel="noopener noreferrer"
             style="display:inline-block;background:${BRAND.primary};color:#ffffff;font-family:${FONT.sans};font-size:15px;font-weight:600;
                    text-decoration:none;padding:14px 32px;border-radius:8px;letter-spacing:0.2px;">
            ${cta.label}
          </a>
        </td>
      </tr>`
    : '';

  const preheaderHidden = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheader}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${title}</title>
  ${FONT_HEAD}
</head>
<body style="margin:0;padding:0;background:${BRAND.bg};font-family:${FONT.sans};color:${BRAND.text};">
  ${preheaderHidden}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${BRAND.bg};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;">
          <!-- Header -->
          <tr>
            <td style="background:${BRAND.navy};border-radius:12px 12px 0 0;padding:28px 32px;text-align:center;">
              ${renderEmailLogoHtml()}
            </td>
          </tr>
          <!-- Body card -->
          <tr>
            <td style="background:${BRAND.card};border:1px solid ${BRAND.border};border-top:none;border-radius:0 0 12px 12px;padding:36px 32px 28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="font-family:${FONT.sans};font-size:22px;font-weight:700;color:${BRAND.text};padding-bottom:16px;line-height:1.3;">
                    ${title}
                  </td>
                </tr>
                <tr>
                  <td style="font-family:${FONT.sans};font-size:15px;line-height:1.65;color:#3f3f46;">
                    ${bodyHtml}
                  </td>
                </tr>
                ${ctaBlock}
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 8px 0 8px;text-align:center;font-family:${FONT.sans};font-size:12px;line-height:1.6;color:${BRAND.muted};">
              ${footerNote ? `<p style="margin:0 0 8px 0;">${footerNote}</p>` : ''}
              <p style="margin:0;">&copy; ${year} CiaoNest Pakistan. All rights reserved.</p>
              <p style="margin:8px 0 0 0;">
                <a href="https://ciaonest.com" style="color:${BRAND.primary};text-decoration:none;">ciaonest.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

module.exports = {
  renderEmailLayout,
  renderEmailLogoHtml,
  getEmailLogoIconUrl,
  emailParagraph,
  emailAlertBox,
  emailInfoTable,
  emailInfoRow,
  emailMutedText,
  emailMetaLine,
  BRAND,
  FONT,
  escapeHtml,
};
