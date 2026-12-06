import { ProviderProfile } from '../models/ProviderProfile.js';
import { Service } from '../models/Service.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { Notification } from '../models/Notification.js';
import { persistUploadedFile } from '../config/cloudinary.js';

export async function getProviders(req, res, next) {
  try {
    const { category = '', city = '', verified, search = '' } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = category;
    if (city && city !== 'All Cities') filter.city = new RegExp(`^${city.trim()}$`, 'i');
    if (verified === 'true') filter.isVerified = true;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ fullName: regex }, { headline: regex }, { category: regex }, { city: regex }];
    }

    const providers = await ProviderProfile.find(filter)
      .sort({ isVerified: -1, ratingAverage: -1, completedJobs: -1 })
      .lean();

    return res.json({ providers });
  } catch (error) {
    next(error);
  }
}

export async function getProviderById(req, res, next) {
  try {
    const provider = await ProviderProfile.findById(req.params.id).lean();
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found.' });
    }

    const [services, reviews] = await Promise.all([
      Service.find({ provider: provider._id, isActive: true }).lean(),
      Review.find({ provider: provider._id })
        .populate('customer', 'name city')
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
    ]);

    return res.json({ provider, services, reviews });
  } catch (error) {
    next(error);
  }
}

export async function getMyProviderDashboard(req, res, next) {
  try {
    const provider = await ProviderProfile.findOne({ user: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found.' });
    }

    const [bookings, services, notifications] = await Promise.all([
      Booking.find({ provider: provider._id })
        .populate('customer', 'name phone city email')
        .populate('service', 'title category price')
        .sort({ createdAt: -1 })
        .lean(),
      Service.find({ provider: provider._id }).lean(),
      Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const pendingJobs = bookings.filter((b) =>
      ['Requested', 'Accepted', 'On the way', 'In Progress'].includes(b.status)
    ).length;
    const completedBookings = bookings.filter((b) => b.status === 'Completed');
    const totalEarnings = completedBookings.reduce((sum, b) => sum + (b.price || 0), 0);

    return res.json({
      provider,
      stats: {
        totalJobs: bookings.length,
        pendingJobs,
        completedJobs: completedBookings.length,
        totalEarnings,
        ratingAverage: provider.ratingAverage,
        activeServices: services.length,
      },
      recentBookings: bookings.slice(0, 10),
      bookings,
      services,
      notifications,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMyProviderProfile(req, res, next) {
  try {
    const provider = await ProviderProfile.findOne({ user: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found.' });
    }

    const updatableFields = [
      'fullName',
      'headline',
      'bio',
      'category',
      'city',
      'serviceAreas',
      'experienceYears',
      'startingPrice',
      'availability',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        provider[field] = req.body[field];
      }
    }

    await provider.save();
    return res.json({ provider });
  } catch (error) {
    next(error);
  }
}

export async function submitProviderOnboarding(req, res, next) {
  try {
    const provider = await ProviderProfile.findOne({ user: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found.' });
    }

    const { fullName, email, phone, cnicNumber, category, city, bio, experienceYears, startingPrice } =
      req.body;

    if (!fullName || !cnicNumber) {
      return res.status(400).json({ message: 'Full name and CNIC number are required.' });
    }

    const normalizedCnic = String(cnicNumber).trim();
    if (!/^\d{5}-\d{7}-\d{1}$/.test(normalizedCnic) && !/^\d{13}$/.test(normalizedCnic)) {
      return res.status(400).json({
        message: 'Please enter a valid Pakistani CNIC (e.g. 35202-1234567-1 or 13 digits).',
      });
    }

    if (phone) {
      req.user.phone = String(phone).trim();
    }
    if (email && String(email).toLowerCase().trim() !== req.user.email) {
      req.user.email = String(email).toLowerCase().trim();
    }
    req.user.name = String(fullName).trim();
    await req.user.save();

    provider.fullName = String(fullName).trim();
    provider.cnicNumber = normalizedCnic;
    if (category) provider.category = category;
    if (city) provider.city = city;
    if (bio !== undefined) provider.bio = bio;
    if (experienceYears !== undefined) provider.experienceYears = Number(experienceYears);
    if (startingPrice !== undefined) provider.startingPrice = Number(startingPrice);

    const files = req.files || {};
    if (files.cnicFront?.[0]) {
      const uploaded = await persistUploadedFile(files.cnicFront[0], 'sahulat/cnic');
      provider.cnicFrontUrl = uploaded.url;
    }
    if (files.cnicBack?.[0]) {
      const uploaded = await persistUploadedFile(files.cnicBack[0], 'sahulat/cnic');
      provider.cnicBackUrl = uploaded.url;
    }
    if (files.certificate?.[0]) {
      const uploaded = await persistUploadedFile(files.certificate[0], 'sahulat/certificates');
      provider.certificateUrl = uploaded.url;
    }

    provider.verificationStatus = 'pending';
    await provider.save();

    await Notification.create({
      user: req.user._id,
      title: 'Verification Documents Submitted',
      message: 'Your CNIC and onboarding profile are now pending verification review.',
      type: 'verification',
    });

    return res.json({
      message: 'Onboarding application submitted and marked pending verification.',
      provider,
    });
  } catch (error) {
    next(error);
  }
}
