
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Booking } from '../models/Booking.js';
import { WalletTransaction } from '../models/WalletTransaction.js';
import { Notification } from '../models/Notification.js';
import { emitBookingUpdate, emitNotification } from '../utils/socket.js';

function generateRefCode(prefix) {
  return `${prefix}-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

function normalizeKey(value) {
  if (typeof value !== 'string') return null;
  const key = value.trim();
  return key.length >= 8 && key.length <= 128 ? key : null;
}

async function findExistingTransaction(userId, key) {
  return WalletTransaction.findOne({
    user: userId,
    idempotencyKey: key,
  }).lean();
}

export async function getWalletOverview(req, res, next) {
  try {
    const [user, transactions] = await Promise.all([
      User.findById(req.user._id).select('walletBalance name email').lean(),
      WalletTransaction.find({ user: req.user._id })
        .populate('booking', 'trackingNumber status totalAmount scheduledDate')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    const totalSpent = transactions
      .filter((t) => t.type === 'debit' && t.status === 'Completed')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalCredited = transactions
      .filter((t) => ['credit', 'refund'].includes(t.type) && t.status === 'Completed')
      .reduce((sum, t) => sum + t.amount, 0);

    return res.json({
      balance: user?.walletBalance ?? 0,
      currency: 'PKR',
      totalSpent,
      totalCredited,
      transactions,
    });
  } catch (error) {
    next(error);
  }
}

export async function sandboxTopUpWallet(req, res, next) {
  const session = await mongoose.startSession();
  let result;

  try {
    const { amount } = req.body;
    const numericAmount = Number(amount);
    const rawKey = normalizeKey(req.body.idempotencyKey);

    if (!rawKey) {
      return res.status(400).json({
        message: 'A valid idempotencyKey (8–128 characters) is required.',
      });
    }

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < 100 ||
      numericAmount > 100000
    ) {
      return res.status(400).json({
        message: 'Top-up amount must be between PKR 100 and PKR 100,000.',
      });
    }

    // Separate top-up keys from booking-payment keys.
    const idempotencyKey = `topup:${rawKey}`;

    await session.withTransaction(async () => {
      const existing = await findExistingTransaction(req.user._id, idempotencyKey);

      if (existing) {
        const user = await User.findById(req.user._id)
          .select('walletBalance')
          .session(session)
          .lean();

        result = {
          idempotentReplay: true,
          balance: user?.walletBalance ?? existing.balanceAfter,
          transaction: existing,
        };
        return;
      }

      const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $inc: { walletBalance: numericAmount } },
        { new: true, session }
      );

      if (!updatedUser) {
        throw new Error('User account not found.');
      }

      const [transaction] = await WalletTransaction.create(
        [{
          user: req.user._id,
          type: 'credit',
          amount: numericAmount,
          balanceAfter: updatedUser.walletBalance,
          description: 'Sandbox wallet top-up (Test Mode)',
          referenceCode: generateRefCode('TOP'),
          idempotencyKey,
          paymentChannel: 'Sandbox Top-Up',
          status: 'Completed',
        }],
        { session }
      );

      result = {
        idempotentReplay: false,
        balance: updatedUser.walletBalance,
        transaction: transaction.toObject(),
      };
    });

    return res.status(result.idempotentReplay ? 200 : 201).json(result);
  } catch (error) {
    if (error.code === 11000) {
      try {
        const existing = await findExistingTransaction(
          req.user._id,
          `topup:${normalizeKey(req.body.idempotencyKey)}`
        );

        if (existing) {
          const user = await User.findById(req.user._id)
            .select('walletBalance')
            .lean();

          return res.json({
            idempotentReplay: true,
            balance: user?.walletBalance ?? existing.balanceAfter,
            transaction: existing,
          });
        }
      } catch (lookupError) {
        return next(lookupError);
      }
    }
    return next(error);
  } finally {
    await session.endSession();
  }
}

export async function payBookingWithWallet(req, res, next) {
  const session = await mongoose.startSession();
  let result;
  let notificationData = null;
  let bookingForSocket = null;

  try {
    const { bookingId } = req.body;
    const rawKey = normalizeKey(req.body.idempotencyKey);

    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({ message: 'A valid bookingId is required.' });
    }

    if (!rawKey) {
      return res.status(400).json({
        message: 'A valid idempotencyKey (8–128 characters) is required.',
      });
    }

    const idempotencyKey = `pay:${rawKey}`;

    await session.withTransaction(async () => {
      const existing = await WalletTransaction.findOne({
        user: req.user._id,
        idempotencyKey,
      })
        .session(session)
        .lean();

      if (existing) {
        const user = await User.findById(req.user._id)
          .select('walletBalance')
          .session(session)
          .lean();

        const existingBooking = existing.booking
          ? await Booking.findById(existing.booking).session(session).lean()
          : null;

        result = {
          idempotentReplay: true,
          balance: user?.walletBalance ?? existing.balanceAfter,
          transaction: existing,
          booking: existingBooking,
        };
        return;
      }

      const booking = await Booking.findById(bookingId)
        .populate('service', 'title')
        .populate('provider', 'fullName user')
        .session(session);

      if (!booking) {
        const error = new Error('Booking not found.');
        error.status = 404;
        throw error;
      }

      if (booking.customer.toString() !== req.user._id.toString()) {
        const error = new Error('You can only pay for your own bookings.');
        error.status = 403;
        throw error;
      }

      if (booking.status === 'Cancelled') {
        const error = new Error('Cannot pay for a cancelled booking.');
        error.status = 400;
        throw error;
      }

      if (booking.paymentStatus === 'Paid') {
        const error = new Error('This booking has already been paid.');
        error.status = 409;
        throw error;
      }

      const amount = booking.totalAmount;

      const debitedUser = await User.findOneAndUpdate(
        {
          _id: req.user._id,
          walletBalance: { $gte: amount },
        },
        { $inc: { walletBalance: -amount } },
        { new: true, session }
      );

      if (!debitedUser) {
        const current = await User.findById(req.user._id)
          .select('walletBalance')
          .session(session)
          .lean();

        const error = new Error(
          `Insufficient Sahulat Wallet balance. Required: PKR ${amount.toLocaleString()}, Available: PKR ${(current?.walletBalance ?? 0).toLocaleString()}.`
        );
        error.status = 400;
        throw error;
      }

      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          customer: req.user._id,
          paymentStatus: { $ne: 'Paid' },
          status: { $ne: 'Cancelled' },
        },
        {
          $set: {
            paymentStatus: 'Paid',
            paymentMethod: 'Wallet',
          },
        },
        { new: true, session }
      );

      if (!updatedBooking) {
        throw new Error('Booking payment could not be confirmed. Please retry.');
      }

      const [transaction] = await WalletTransaction.create(
        [{
          user: req.user._id,
          type: 'debit',
          amount,
          balanceAfter: debitedUser.walletBalance,
          description: `Payment for ${booking.service?.title || 'Service'} (${booking.trackingNumber})`,
          booking: booking._id,
          referenceCode: generateRefCode('PAY'),
          idempotencyKey,
          paymentChannel: 'Sahulat Wallet',
          status: 'Completed',
        }],
        { session }
      );

      const [notification] = await Notification.create(
        [{
          user: req.user._id,
          title: 'Payment Receipt Issued',
          message: `PKR ${amount.toLocaleString()} paid for booking ${booking.trackingNumber} (Ref: ${transaction.referenceCode}).`,
          type: 'wallet',
          relatedBooking: booking._id,
        }],
        { session }
      );

      result = {
        idempotentReplay: false,
        balance: debitedUser.walletBalance,
        transaction: transaction.toObject(),
        booking: updatedBooking,
      };

      notificationData = notification.toObject();
      bookingForSocket = updatedBooking;
    });

    // Emit only after the database transaction commits.
    if (notificationData) {
      emitNotification(req.user._id, notificationData);
    }
    if (bookingForSocket) {
      emitBookingUpdate(bookingForSocket);
    }

    return res.status(result.idempotentReplay ? 200 : 201).json(result);
  } catch (error) {
    if (error.code === 11000) {
      try {
        const existing = await WalletTransaction.findOne({
          user: req.user._id,
          idempotencyKey: `pay:${normalizeKey(req.body.idempotencyKey)}`,
        }).lean();

        if (existing) {
          const user = await User.findById(req.user._id)
            .select('walletBalance')
            .lean();
          const booking = existing.booking
            ? await Booking.findById(existing.booking).lean()
            : null;

          return res.json({
            idempotentReplay: true,
            balance: user?.walletBalance ?? existing.balanceAfter,
            transaction: existing,
            booking,
          });
        }
      } catch (lookupError) {
        return next(lookupError);
      }
    }

    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    return next(error);
  } finally {
    await session.endSession();
  }
}

export async function getTransactionReceipt(req, res, next) {
  try {
    const transaction = await WalletTransaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    })
      .populate({
        path: 'booking',
        populate: [
          { path: 'service', select: 'title category price' },
          { path: 'provider', select: 'fullName city category' },
        ],
      })
      .lean();

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction receipt not found.' });
    }

    return res.json({ transaction });
  } catch (error) {
    next(error);
  }
}
