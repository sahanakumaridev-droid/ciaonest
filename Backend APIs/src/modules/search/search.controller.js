'use strict';

const ResponseTraits = require('../../core/traits/response.traits');
const SearchService = require('./search.service');
const { validate, parseSearchPromptSchema } = require('./search.validator');

const SearchController = {
  async parse(req, res, next) {
    try {
      const { prompt } = validate(parseSearchPromptSchema, req.body);
      const filters = await SearchService.parsePrompt(prompt);
      return ResponseTraits.success(res, filters);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = SearchController;
