'use strict';

const ResponseTraits = require('../../core/traits/response.traits');
const ListingOrganizeService = require('./listing-organize.service');
const RecommendationsService = require('./recommendations.service');
const ChatService = require('./chat.service');
const { validate, organizeListingSchema, recommendSchema, chatSchema } = require('./ai.validator');

const AiController = {
  async organizeListing(req, res, next) {
    try {
      const { rawText } = validate(organizeListingSchema, req.body);
      const data = await ListingOrganizeService.organize(rawText);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async recommend(req, res, next) {
    try {
      const filters = validate(recommendSchema, req.body);
      const data = await RecommendationsService.suggest(filters);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async chat(req, res, next) {
    try {
      const { message, history } = validate(chatSchema, req.body);
      const data = await ChatService.reply(message, history);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AiController;
