'use strict';

/**
 * Chatbot knowledge is the approved CiaoNest Q&A set (also exported as PDF).
 * The PDF is a document copy — live answers use the structured source so
 * questions actually match instead of failing on PDF text extraction.
 */

const source = require('./approved-qa-source');
const path = require('path');

const PDF_PATH = path.join(__dirname, '../../../content/CiaoNest_Approved_QA.pdf');

const UNKNOWN_REPLY = source.UNKNOWN_REPLY
  || "I don't have that information in CiaoNest's approved help content. Please contact the CiaoNest team on WhatsApp/phone +92 329 3444576, email info@ciaonest.com or support@ciaonest.com, or use the Help/Contact pages.";

module.exports = {
  ENTRIES: source.ENTRIES,
  UNKNOWN_REPLY,
  PDF_PATH,
};
