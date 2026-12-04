/**
 * @typedef {Object} StudentUser
 * @property {string} id
 * @property {string} email
 * @property {string} fullName
 * @property {string} phone
 * @property {string} university
 * @property {string} program
 * @property {string} year
 * @property {string} city
 * @property {string[]} preferredAreas
 * @property {[number, number]} budget
 * @property {string} genderPreference
 * @property {string | null} avatarUrl
 * @property {string} createdAt
 * @property {string} referralCode
 */

/**
 * @typedef {Object} DashboardActivity
 * @property {string} id
 * @property {string} type
 * @property {string} message
 * @property {string} createdAt
 * @property {number} [propertyId]
 */

/**
 * @typedef {Object} DashboardMessage
 * @property {string} id
 * @property {number} propertyId
 * @property {string} landlordName
 * @property {string} lastMessage
 * @property {string} lastAt
 * @property {number} unread
 */

/**
 * @typedef {Object} DashboardBooking
 * @property {string} id
 * @property {number} propertyId
 * @property {string} status
 * @property {string} label
 * @property {string} scheduledAt
 * @property {string} note
 */

/**
 * @typedef {Object} StudentDashboardData
 * @property {number[]} comparePropertyIds
 * @property {Object} lastSearch
 */

export {};
