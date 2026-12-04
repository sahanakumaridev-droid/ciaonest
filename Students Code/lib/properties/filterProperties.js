/**
 * @typedef {Object} PropertyListing
 * @property {number} id
 * @property {string} title
 * @property {number} rent
 * @property {string} location
 * @property {string} city
 * @property {string} area
 * @property {string} university
 * @property {string} universityShort
 * @property {string} image
 * @property {number} rating
 * @property {number} reviews
 * @property {boolean} verified
 * @property {boolean} featured
 * @property {string[]} facilities
 * @property {number} rooms
 * @property {'shared'|'private'|'apartment'|'hostel'} roomType
 * @property {'boys'|'girls'|'coed'} gender
 * @property {number} lat
 * @property {number} lng
 * @property {string} addedAt
 */

/**
 * @typedef {Object} PropertyFilters
 * @property {string} keyword
 * @property {string} university
 * @property {string} area
 * @property {[number, number]} budget
 * @property {string} roomType
 * @property {string} gender
 * @property {boolean} verifiedOnly
 * @property {string[]} facilities
 * @property {string} sort
 */

import { DEFAULT_BUDGET } from "./searchConstants";

export const DEFAULT_FILTERS = {
  keyword: "",
  university: "",
  universityId: "",
  city: "",
  area: "",
  budget: [...DEFAULT_BUDGET],
  roomType: "all",
  gender: "all",
  verifiedOnly: false,
  facilities: [],
  sort: "recommended",
};
