const mongoose = require('mongoose');

const tourSchema = new mongoose.Schema(
  {
  name: {
    type: String,
    required: [true, 'A tour must have a name'],
    unique: true,
  },
  price: {
    type: Number,
    required: [true, 'A tour must have a price'],
  },
  duration: Number,
  destination: String,
  location: String,
  maxGroupSize: Number,
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'difficult'],
  },
  ratingsQuantity: {
    type: Number,
    default: 0,
  },
  ratingsAverage: {
    type: Number,
    default: 4.5,
  },
  summary: String,
  description: String,
  startDates: [Date],
  startLocation: {
    type: {
      type: String,
      enum: ['Point'],
    },
    coordinates: [Number],
    address: String,
    description: String,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  imageCover: String,
  images: [String],
  },
  { timestamps: true }
);

tourSchema.index({ startLocation: '2dsphere' });
tourSchema.index({ name: 'text', destination: 'text', summary: 'text' });

tourSchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'tour',
  localField: '_id',
});

const Tour = mongoose.model('Tour', tourSchema);
module.exports = Tour;
