const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', (notification) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${notification.trackingId}`);

    setTimeout(() => {
      try {
        console.log(`[NOTIFY] done ${new Date().toISOString()} ${notification.trackingId}`);
      } catch (error) {
        console.error('[NOTIFY] error', error);
      }
    }, 2000);
  } catch (error) {
    console.error('[NOTIFY] error', error);
  }
});

module.exports = parcelEvents;
