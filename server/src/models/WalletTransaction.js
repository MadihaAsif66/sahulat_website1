import mongoose from 'mongoose';

const walletTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['credit', 'debit', 'refund'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    referenceCode: {
      type: String,
      required: true,
      unique: true,
    },
    idempotencyKey: {
      type: String,
      default: null,
    },
    paymentChannel: {
      type: String,
      enum: ['Sahulat Wallet', 'Sandbox Top-Up', 'Provider Payout'],
      default: 'Sahulat Wallet',
    },
    status: {
      type: String,
      enum: ['Completed', 'Pending', 'Failed'],
      default: 'Completed',
    },
  },
  { timestamps: true }
);

walletTransactionSchema.index(
  { user: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: 'string' } },
  }
);

export const WalletTransaction = mongoose.model('WalletTransaction', walletTransactionSchema);
