'use strict';

// Vercel entry point: every request (pages, static files, API) goes through the same handler as `npm start`.
module.exports = require('../server').handler;
