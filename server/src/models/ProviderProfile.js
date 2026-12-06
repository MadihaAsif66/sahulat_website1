import mongoose from 'mongoose';

const providerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    headline: {
      type: String,
      trim: true,
      default: 'Verified Service Specialist',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Home Cleaning',
        'Electrician',
        'Plumbing',
        'AC Repair',
        'Healthcare',
        'Beauty & Wellness',
        'Tutoring',
        'Home Maintenance',
      ],
      default: 'Home Cleaning',
    },
    city: {
      type: String,
      trim: true,
      default: 'Lahore',
    },
    serviceAreas: {
      type: [String],
      default: ['DHA', 'Gulberg', 'Model Town'],
    },
    experienceYears: {
      type: Number,
      default: 2,
      min: 0,
      max: 60,
    },
    startingPrice: {
      type: Number,
      default: 1500,
      min: 100,
    },
    profilePhotoUrl: {
      type: String,
      default: '',
    },
    cnicNumber: {
      type: String,
      trim: true,
      default: '',
    },
    cnicFrontUrl: {
      type: String,
      default: '',
    },
    cnicBackUrl: {
      type: String,
      default: '',
    },
    certificateUrl: {
      type: String,
      default: '',
    },
    verificationStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'approved', 'rejected'],
      default: 'not_submitted',
    },
    isVerified: {
      type: Boolean,
      default: false,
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
    completedJobs: {
      type: Number,
      default: 0,
      min: 0,
    },
    availability: {
      isAvailable: { type: Boolean, default: true },
      days: {
        type: [String],
        default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
      slots: {
        type: [String],
        default: [
          '09:00 AM - 11:00 AM',
          '11:30 AM - 01:30 PM',
          '02:30 PM - 04:30 PM',
          '05:00 PM - 07:00 PM',
        ],
      },
    },
  },
  { timestamps: true }
);

export const ProviderProfile = mongoose.model('ProviderProfile', providerProfileSchema);
