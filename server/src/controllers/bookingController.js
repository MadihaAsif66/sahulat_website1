import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Service } from '../models/Service.js';
import { ProviderProfile } from '../models/ProviderProfile.js';
import { Review } from '../models/Review.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { WalletTransaction } from '../models/WalletTransaction.js';
import { emitBookingUpdate, emitNotification } from '../utils/socket.js';

const PLATFORM_FEE_PKR = 150;

const ALLOWED_PROVIDER_TRANSITIONS = {
  Requested: ['Accepted', 'Cancelled'],
  Accepted: ['On the way', 'Cancelled'],
  'On the way': ['In Progress'],
  'In Progress': ['Completed'],
  Completed: [],
  Cancelled: [],
};

function generateTrackingNumber() {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SHL-${new Date().getFullYear().toString().slice(-2)}${randomPart}`;
}

export async function createBooking(req, res, next) {
  try {
    const {
      serviceId,
      providerId,
      scheduledDate,
      timeSlot,
      address,
      instructions = '',
      paymentMethod = 'Wallet',
    } = req.body;

    if (!serviceId || !scheduledDate || !timeSlot || !address?.street || !address?.area || !address?.city) {
      return res.status(400).json({
        message: 'Service, date, time slot, and complete address (street, area, city) are required.',
      });
    }

    const service = await Service.findById(serviceId).populate('provider');
    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Selected service was not found or is inactive.' });
    }

    const provider = service.provider;

if (!provider) {
  return res.status(400).json({
    message: 'This service does not have an assigned provider.',
  });
}

    const price = service.price;
    const platformFee = PLATFORM_FEE_PKR;
    const totalAmount = price + platformFee;

    const booking = await Booking.create({
      trackingNumber: generateTrackingNumber(),
      customer: req.user._id,
      provider: provider._id,
      service: service._id,
      scheduledDate: String(scheduledDate).trim(),
      timeSlot: String(timeSlot).trim(),
      address: {
        label: address.label || 'Home',
        street: String(address.street).trim(),
        area: String(address.area).trim(),
        city: String(address.city).trim(),
      },
      instructions: String(instructions).trim(),
      price,
      platformFee,
      totalAmount,
      status: 'Requested',
      paymentMethod: paymentMethod === 'Cash on Service' ? 'Cash on Service' : 'Wallet',
      paymentStatus: 'Unpaid',
      statusHistory: [
        {
          status: 'Requested',
          note: 'Booking submitted by customer.',
          updatedBy: req.user._id,
        },
      ],
    });

    const populated = await Booking.findById(booking._id)
      .populate('customer', 'name email phone city')
      .populate('provider', 'fullName headline category city isVerified ratingAverage user profilePhotoUrl')
      .populate('service', 'title category price durationMinutes slug');

    if (provider.user) {
      const notification = await Notification.create({
        user: provider.user,
        title: 'New Booking Request',
        message: `${req.user.name} requested ${service.title} on ${scheduledDate} (${timeSlot}).`,
        type: 'booking',
        relatedBooking: booking._id,
      });
      emitNotification(provider.user, notification);
    }

    emitBookingUpdate(populated);

    return res.status(201).json({ booking: populated });
  } catch (error) {
    next(error);
  }
}

export async function getMyBookings(req, res, next) {
  try {
    const { status = '' } = req.query;
    const filter = { customer: req.user._id };
    if (status && status !== 'All') {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('provider', 'fullName headline category city isVerified ratingAverage profilePhotoUrl')
      .populate('service', 'title category price durationMinutes slug')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ bookings });
  } catch (error) {
    next(error);
  }
}

export async function getBookingByIdOrTracking(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { trackingNumber: id.toUpperCase().trim() };

    const booking = await Booking.findOne(query)
      .populate('customer', 'name email phone city')
      .populate('provider', 'fullName headline category city isVerified ratingAverage user profilePhotoUrl')
      .populate('service', 'title category price durationMinutes slug shortDescription')
      .lean();

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const isCustomer = booking.customer?._id?.toString() === req.user._id.toString();
    const isProvider = booking.provider?.user?.toString() === req.user._id.toString();
    if (!isCustomer && !isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to view this booking.' });
    }

    return res.json({ booking });
  } catch (error) {
    next(error);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, note = '', cancellationReason = '' } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Target status is required.' });
    }

    const booking = await Booking.findById(id)
      .populate('provider')
      .populate('service', 'title price');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const isCustomer = booking.customer.toString() === req.user._id.toString();
    const isProvider = booking.provider?.user?.toString() === req.user._id.toString();

    if (!isCustomer && !isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this booking.' });
    }

    if (isCustomer && !isProvider) {
      if (status !== 'Cancelled') {
        return res.status(403).json({ message: 'Customers can only cancel eligible bookings.' });
      }
      if (!['Requested', 'Accepted'].includes(booking.status)) {
        return res.status(400).json({
          message: `Cannot cancel a booking that is already "${booking.status}".`,
        });
      }
    } else if (isProvider) {
      const allowedNext = ALLOWED_PROVIDER_TRANSITIONS[booking.status] || [];
      if (!allowedNext.includes(status)) {
        return res.status(400).json({
          message: `Invalid status transition from "${booking.status}" to "${status}".`,
        });
      }
    }

    booking.status = status;
    if (status === 'Cancelled' && cancellationReason) {
      booking.cancellationReason = String(cancellationReason).trim();
    }

    booking.statusHistory.push({
      status,
      note: note || `Status updated to ${status}.`,
      updatedBy: req.user._id,
    });

    if (status === 'Cancelled' && booking.paymentStatus === 'Paid') {
      const updatedCustomer = await User.findByIdAndUpdate(
        booking.customer,
        { $inc: { walletBalance: booking.totalAmount } },
        { new: true }
      );
      if (updatedCustomer) {
        booking.paymentStatus = 'Refunded';
        await WalletTransaction.create({
          user: booking.customer,
          type: 'refund',
          amount: booking.totalAmount,
          balanceAfter: updatedCustomer.walletBalance,
          description: `Refund for cancelled booking ${booking.trackingNumber}`,
          booking: booking._id,
          referenceCode: `RFD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          paymentChannel: 'Sahulat Wallet',
          status: 'Completed',
        });
      }
    }

    if (status === 'Completed') {
      await ProviderProfile.findByIdAndUpdate(booking.provider._id, {
        $inc: { completedJobs: 1 },
      });

      if (booking.paymentStatus === 'Paid' && booking.provider?.user) {
        const providerUser = await User.findByIdAndUpdate(
          booking.provider.user,
          { $inc: { walletBalance: booking.price } },
          { new: true }
        );
        if (providerUser) {
          await WalletTransaction.create({
            user: providerUser._id,
            type: 'credit',
            amount: booking.price,
            balanceAfter: providerUser.walletBalance,
            description: `Earnings from completed job ${booking.trackingNumber}`,
            booking: booking._id,
            referenceCode: `PAYOUT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
            paymentChannel: 'Provider Payout',
            status: 'Completed',
          });
        }
      }
    }

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('customer', 'name email phone city')
      .populate('provider', 'fullName headline category city isVerified ratingAverage user profilePhotoUrl')
      .populate('service', 'title category price durationMinutes slug');

    const recipientUserId = isProvider ? booking.customer : booking.provider?.user;
    if (recipientUserId) {
      const notification = await Notification.create({
        user: recipientUserId,
        title: `Booking ${status}`,
        message: `Booking ${booking.trackingNumber} (${booking.service?.title || 'Service'}) is now ${status}.`,
        type: 'booking',
        relatedBooking: booking._id,
      });
      emitNotification(recipientUserId, notification);
    }

    emitBookingUpdate(populated);

    return res.json({ booking: populated });
  } catch (error) {
    next(error);
  }
}

export async function submitBookingReview(req, res, next) {
  try {
    const { id } = req.params;
    const { rating, comment = '' } = req.body;

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the customer can review this booking.' });
    }

    if (booking.status !== 'Completed') {
      return res.status(400).json({ message: 'You can only review completed bookings.' });
    }

    if (booking.reviewSubmitted) {
      return res.status(409).json({ message: 'A review has already been submitted for this booking.' });
    }

    const review = await Review.create({
      booking: booking._id,
      service: booking.service,
      provider: booking.provider,
      customer: req.user._id,
      rating: numericRating,
      comment: String(comment).trim(),
    });

    booking.reviewSubmitted = true;
    await booking.save();

    const [serviceReviews, providerReviews] = await Promise.all([
      Review.find({ service: booking.service }).lean(),
      Review.find({ provider: booking.provider }).lean(),
    ]);

    const serviceAvg =
      serviceReviews.reduce((acc, r) => acc + r.rating, 0) / (serviceReviews.length || 1);
    const providerAvg =
      providerReviews.reduce((acc, r) => acc + r.rating, 0) / (providerReviews.length || 1);

    await Promise.all([
      Service.findByIdAndUpdate(booking.service, {
        ratingAverage: Number(serviceAvg.toFixed(1)),
        reviewCount: serviceReviews.length,
      }),
      ProviderProfile.findByIdAndUpdate(booking.provider, {
        ratingAverage: Number(providerAvg.toFixed(1)),
        reviewCount: providerReviews.length,
      }),
    ]);

    return res.status(201).json({ review });
  } catch (error) {
    next(error);
  }
}
