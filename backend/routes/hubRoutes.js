const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        data: cachedHubs,
      });
    }

    const hubs = await Hub.find();
    const serializedHubs = hubs.map((hub) => hub.toObject());
    cache.set(HUBS_CACHE_KEY, serializedHubs);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      data: serializedHubs,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: hub,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
