
import { User } from '../models/User.js';
import { ProviderProfile } from '../models/ProviderProfile.js';
import { Service } from '../models/Service.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';

function getPagination(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// DASHBOARD STATISTICS
export async function getAdminStats(req, res, next) {
  try {
    const [
      totalCustomers,
      totalProviders,
      totalServices,
      totalBookings,
      totalReviews,
      pendingVerifications,
      approvedProviders,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      Service.countDocuments(),
      Booking.countDocuments(),
      Review.countDocuments(),
      ProviderProfile.countDocuments({ verificationStatus: 'pending' }),
      ProviderProfile.countDocuments({ verificationStatus: 'approved' }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalProviders,
        totalServices,
        totalBookings,
        totalReviews,
        pendingVerifications,
        approvedProviders,
      },
    });
  } catch (error) {
    next(error);
  }
}

// CUSTOMERS
export async function getAdminCustomers(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search = String(req.query.search || '').trim();

    const filter = { role: 'customer' };

    if (search) {
      const regex = { $regex: escapeRegex(search), $options: 'i' };

      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    const [customers, total] = await Promise.all([
      User.find(filter)
        .select('name email phone city createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

// PROVIDERS
export async function getAdminProviders(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || '').trim();

    const filter = {};

    if (['pending', 'approved', 'rejected', 'not_submitted'].includes(status)) {
      filter.verificationStatus = status;
    }

    if (search) {
      const regex = { $regex: escapeRegex(search), $options: 'i' };

      filter.$or = [
        { fullName: regex },
        { category: regex },
        { city: regex },
      ];
    }

    const [providers, total] = await Promise.all([
      ProviderProfile.find(filter)
        .select('user fullName category city verificationStatus isVerified ratings completedJobs createdAt')
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ProviderProfile.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      providers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

// APPROVE OR REJECT PROVIDER
export async function updateProviderVerification(req, res, next) {
  try {
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be approved or rejected.',
      });
    }

    const provider = await ProviderProfile.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: status,
        isVerified: status === 'approved',
      },
      { new: true, runValidators: true }
    ).select('fullName category city verificationStatus isVerified');

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Provider ${status} successfully.`,
      provider,
    });
  } catch (error) {
    next(error);
  }
}

// SERVICES
export async function getAdminServices(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search = String(req.query.search || '').trim();

    const filter = {};

    if (search) {
      const regex = { $regex: escapeRegex(search), $options: 'i' };

      filter.$or = [
        { title: regex },
        { category: regex },
        { city: regex },
      ];
    }

    const [services, total] = await Promise.all([
      Service.find(filter)
        .populate('provider', 'fullName category city verificationStatus')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Service.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      services,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

// ACTIVATE OR DEACTIVATE SERVICE
export async function updateServiceStatus(req, res, next) {
  try {
    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive must be true or false.',
      });
    }

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true, runValidators: true }
    ).select('title category isActive');

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Service status updated successfully.',
      service,
    });
  } catch (error) {
    next(error);
  }
}

// BOOKINGS
export async function getAdminBookings(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const status = String(req.query.status || '').trim();

    const filter = {};

    const allowedStatuses = [
      'Requested',
      'Accepted',
      'On the way',
      'In Progress',
      'Completed',
      'Cancelled',
    ];

    if (allowedStatuses.includes(status)) {
      filter.status = status;
    }

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('customer', 'name email phone')
        .populate({
          path: 'provider',
          select: 'fullName category city',
          populate: {
            path: 'user',
            select: 'name email phone',
          },
        })
        .populate('service', 'title category price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

// REVIEWS
export async function getAdminReviews(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const rating = Number(req.query.rating);

    const filter = {};

    if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
      filter.rating = rating;
    }

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('customer', 'name email')
        .populate('service', 'title category')
        .populate('provider', 'fullName category city')
        .populate('booking', 'status tracking')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}
