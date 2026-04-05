const Room = require('../models/Room');
const { createRoomSchema, updateRoomSchema } = require('../validations/room.validation');

// CREATE a room
const createRoom = async (req, res) => {
  try {
    const parsed = createRoomSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.errors });
    }

    const room = await Room.create({
      ...parsed.data,
      owner: req.user._id
    });

    res.status(201).json({ message: 'Room created successfully', room });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE a room
const updateRoom = async (req, res) => {
  try {
    const parsed = updateRoomSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.errors });
    }

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // check if the logged in user is the owner
    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to update this room' });
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      parsed.data,
      { new: true }
    );

    res.status(200).json({ message: 'Room updated successfully', room: updatedRoom });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE a room
const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // check if the logged in user is the owner
    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to delete this room' });
    }

    await Room.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Room deleted successfully' });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET all rooms (for the logged in user)
const getMyRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ owner: req.user._id });
    res.status(200).json({ rooms });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// SEARCH & FILTER rooms
const searchRooms = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, capacity, checkIn, checkOut } = req.query;

    // build filter object dynamically
    let filter = { isAvailable: true };

    if (location) {
      filter.location = { $regex: location, $options: 'i' }; // case-insensitive search
    }

    if (capacity) {
      filter.capacity = { $gte: parseInt(capacity) };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // if checkIn and checkOut are provided, exclude rooms that have overlapping bookings
    if (checkIn && checkOut) {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      if (checkInDate >= checkOutDate) {
        return res.status(400).json({ message: 'checkOut date must be after checkIn date' });
      }

      // find bookings that overlap with requested dates
      const Booking = require('../models/Booking');
      const overlappingBookings = await Booking.find({
        status: 'confirmed',
        $or: [
          { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } }
        ]
      }).select('room');

      // extract room IDs that are already booked
      const bookedRoomIds = overlappingBookings.map(b => b.room.toString());

      // exclude those rooms from results
      filter._id = { $nin: bookedRoomIds };
    }

    const rooms = await Room.find(filter).populate('owner', 'name email');

    res.status(200).json({
      count: rooms.length,
      rooms
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createRoom, updateRoom, deleteRoom, getMyRooms, searchRooms };