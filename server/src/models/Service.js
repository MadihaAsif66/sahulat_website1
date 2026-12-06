import mongoose from 'mongoose';

export const SERVICE_CATEGORIES = [
  'Home Cleaning',
  'Electrician',
  'Plumbing',
  'AC Repair',
  'Healthcare',
  'Beauty & Wellness',
  'Tutoring',
  'Home Maintenance',
];

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: SERVICE_CATEGORIES,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 220,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2500,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProviderProfile',
      required: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      default: 'Lahore',
    },
    areas: {
      type: [String],
      default: ['DHA', 'Gulberg'],
    },
    price: {
      type: Number,
      required: true,
      min: 100,
    },
    durationMinutes: {
      type: Number,
      default: 90,
      min: 15,
    },
    includedItems: {
      type: [String],
      default: [],
    },
    availableSlots: {
      type: [String],
      default: [
        '09:00 AM - 11:00 AM',
        '11:30 AM - 01:30 PM',
        '02:30 PM - 04:30 PM',
        '05:00 PM - 07:00 PM',
      ],
    },
    imageUrl: {
      type: String,
      default: '',
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

serviceSchema.index({ title: 'text', shortDescription: 'text', category: 'text', city: 'text' });

export const Service = mongoose.model('Service', serviceSchema);
