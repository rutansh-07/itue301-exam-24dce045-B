const express = require('express');
const { randomInt } = require('crypto');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

async function generateTrackingId() {
  let trackingId;
  do {
    trackingId = `SP${Date.now()}${randomInt(1000, 10000)}`;
  } while (await Parcel.exists({ trackingId }));
  return trackingId;
}

router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg } = req.body;
      const serviceType = req.body.serviceType || 'standard';

      const originHub = await Hub.findById(originHubId);
      if (!originHub || !originHub.isOperational) {
        return res.status(400).json({
          success: false,
          message: 'Origin hub does not exist or is not operational',
        });
      }

      const customer = await Customer.findById(req.user.id).select('email');
      if (!customer) {
        return res.status(401).json({
          success: false,
          message: 'Customer account no longer exists',
        });
      }

      const charge = Math.round(
        (50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1)
      );
      const parcel = await Parcel.create({
        trackingId: await generateTrackingId(),
        customerId: req.user.id,
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge,
        status: 'booked',
      });

      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer.email,
      });

      return res.status(201).json({
        success: true,
        data: parcel,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own parcels',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: 'Parcel not found',
        });
      }

      const forwardStatuses = [
        'booked',
        'in-transit',
        'out-for-delivery',
        'delivered',
      ];
      const currentIndex = forwardStatuses.indexOf(parcel.status);
      const nextIndex = forwardStatuses.indexOf(req.body?.status);
      if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: 'Parcel status must move forward by exactly one step',
        });
      }

      parcel.status = forwardStatuses[nextIndex];
      await parcel.save();

      return res.status(200).json({
        success: true,
        data: parcel,
      });
    } catch (error) {
      return next(error);
    }
  }
);

module.exports = router;
