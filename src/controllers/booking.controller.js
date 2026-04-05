const Booking = require('../models/Booking');
const Room = require('../models/Room');
const { createBookingSchema } = require('../validations/booking.validation');

// CREATE a booking
const createBooking = async (req, res) => {
  try {
    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.errors });
    }

    const { roomId, checkIn, checkOut } = parsed.data;

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    // validate dates
    if (checkInDate >= checkOutDate) {
      return res.status(400).json({ message: 'checkOut date must be after checkIn date' });
    }

    if (checkInDate < new Date()) {
      return res.status(400).json({ message: 'checkIn date cannot be in the past' });
    }

    // check if room exists
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // check if room is available
    if (!room.isAvailable) {
      return res.status(400).json({ message: 'Room is not available' });
    }

    // check if user is trying to book their own room
    if (room.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot book your own room' });
    }

    // check for overlapping bookings
    const overlapping = await Booking.findOne({
      room: roomId,
      status: 'confirmed',
      $or: [
        { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } }
      ]
    });

    if (overlapping) {
      return res.status(400).json({ message: 'Room is already booked for the selected dates' });
    }

    // create booking
    const booking = await Booking.create({
      room: roomId,
      user: req.user._id,
      checkIn: checkInDate,
      checkOut: checkOutDate
    });

    // populate room and user details
    await booking.populate('room', 'title location price');
    await booking.populate('user', 'name email');

    res.status(201).json({ message: 'Room booked successfully', booking });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET my bookings
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('room', 'title location price')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: bookings.length, bookings });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// CANCEL a booking
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // check if the logged in user owns this booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to cancel this booking' });
    }

    // check if already cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    // check if checkIn date has already passed
    if (new Date() > new Date(booking.checkIn)) {
      return res.status(400).json({ message: 'Cannot cancel a booking that has already started' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(200).json({ message: 'Booking cancelled successfully', booking });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET all bookings for a room (owner only)
const getRoomBookings = async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // only the owner can see bookings for their room
    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to view these bookings' });
    }

    const bookings = await Booking.find({ room: req.params.roomId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: bookings.length, bookings });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking, getRoomBookings };