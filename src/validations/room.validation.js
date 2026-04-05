const { z } = require('zod');

const createRoomSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be a positive number'),
  location: z.string().min(3, 'Location must be at least 3 characters'),
  capacity: z.number().int().positive('Capacity must be a positive integer'),
  amenities: z.array(z.string()).optional()
});

const updateRoomSchema = createRoomSchema.partial(); // all fields optional for update

module.exports = { createRoomSchema, updateRoomSchema };