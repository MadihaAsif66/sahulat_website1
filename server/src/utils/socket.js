import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let ioInstance = null;

export function initSocket(httpServer, allowedOrigin) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigin || 'http://localhost:5173',
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token || !process.env.JWT_SECRET) {
      return next();
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
    } catch {
      // Allow anonymous read-only tracking subscription by booking ID if needed,
      // while authenticated users automatically join their personal rooms.
    }
    next();
  });

  ioInstance.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.on('join:booking', (bookingId) => {
      if (typeof bookingId === 'string' && bookingId.trim()) {
        socket.join(`booking:${bookingId.trim()}`);
      }
    });

    socket.on('leave:booking', (bookingId) => {
      if (typeof bookingId === 'string' && bookingId.trim()) {
        socket.leave(`booking:${bookingId.trim()}`);
      }
    });

    socket.on('join:provider', (providerId) => {
      if (typeof providerId === 'string' && providerId.trim()) {
        socket.join(`provider:${providerId.trim()}`);
      }
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitBookingUpdate(booking) {
  if (!ioInstance || !booking) return;
  const payload = {
    bookingId: booking._id.toString(),
    trackingNumber: booking.trackingNumber,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    statusHistory: booking.statusHistory,
    updatedAt: booking.updatedAt,
  };
  ioInstance.to(`booking:${booking._id.toString()}`).emit('booking:statusUpdated', payload);
  if (booking.customer) {
    const customerId = booking.customer._id ? booking.customer._id.toString() : booking.customer.toString();
    ioInstance.to(`user:${customerId}`).emit('booking:statusUpdated', payload);
  }
  if (booking.provider) {
    const providerId = booking.provider._id ? booking.provider._id.toString() : booking.provider.toString();
    ioInstance.to(`provider:${providerId}`).emit('booking:statusUpdated', payload);
  }
}

export function emitNotification(userId, notification) {
  if (!ioInstance || !userId || !notification) return;
  ioInstance.to(`user:${userId.toString()}`).emit('notification:new', notification);
}
