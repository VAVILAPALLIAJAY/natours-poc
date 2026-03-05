const Tour = require('../models/tourModel');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const APIFeatures = require('../utils/apiFeatures');
const multer = require('multer');

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/img/tours');
  },
  filename: (req, file, cb) => {
    const ext = file.mimetype.split('/')[1];
    cb(null, `tour-${req.params.id}-${Date.now()}-${file.fieldname}.${ext}`);
  },
});

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new AppError('Please upload only images', 400), false);
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

exports.uploadTourImages = upload.fields([
  { name: 'imageCover', maxCount: 1 },
  { name: 'images', maxCount: 3 },
]);

exports.getAllTours = catchAsync(async (req, res) => {
  const features = new APIFeatures(Tour.find(), req.query)
    .filter()
    .search()
    .sort()
    .limitFields()
    .paginate();

  const tours = await features.query;
  res.status(200).json({
    status: 'success',
    results: tours.length,
    data: { tours },
  });
});

exports.getTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id).populate('reviews');
  if (!tour) return next(new AppError('Tour not found', 404));
  res.status(200).json({
    status: 'success',
    data: { tour },
  });
});

exports.createTour = catchAsync(async (req, res) => {
  const payload = { ...req.body };
  if (req.user) payload.createdBy = req.user.id;
  if (
    payload.startLocation &&
    (!payload.startLocation.coordinates ||
      payload.startLocation.coordinates.length < 2)
  ) {
    delete payload.startLocation;
  }
  const newTour = await Tour.create(payload);
  res.status(201).json({
    status: 'success',
    data: { tour: newTour },
  });
});

exports.updateTour = catchAsync(async (req, res, next) => {
  if (
    req.body.startLocation &&
    (!req.body.startLocation.coordinates ||
      req.body.startLocation.coordinates.length < 2)
  ) {
    delete req.body.startLocation;
  }
  const tour = await Tour.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!tour) return next(new AppError('Tour not found', 404));
  res.status(200).json({
    status: 'success',
    data: { tour },
  });
});

exports.deleteTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findByIdAndDelete(req.params.id);
  if (!tour) return next(new AppError('Tour not found', 404));
  res.status(204).json({
    status: 'success',
    data: null,
  });
});

exports.updateTourImages = catchAsync(async (req, res, next) => {
  const updates = {};
  if (req.files && req.files.imageCover && req.files.imageCover[0]) {
    updates.imageCover = req.files.imageCover[0].filename;
  }
  if (req.files && req.files.images && req.files.images.length) {
    updates.images = req.files.images.map((file) => file.filename);
  }

  if (!updates.imageCover && !updates.images) {
    return next(new AppError('No images provided', 400));
  }

  const tour = await Tour.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!tour) return next(new AppError('Tour not found', 404));

  res.status(200).json({
    status: 'success',
    data: { tour },
  });
});
