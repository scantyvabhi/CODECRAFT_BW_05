const { z } = require('zod');

const createBookingSchema = z.object({
  roomId: z.string().min(1, 'Room ID is required'),
  checkIn: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid checkIn date'
  }),
  checkOut: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid checkOut date'
  })
});

module.exports = { createBookingSchema };