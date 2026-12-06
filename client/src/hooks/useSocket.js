import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_BASE_URL } from '../api/client';

export function useSocket({ bookingId, providerId, onBookingUpdate, onNotification } = {}) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('sahulat_token');
    const socket = io(SOCKET_BASE_URL, {
      auth: token ? { token } : {},
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (bookingId) socket.emit('join:booking', bookingId);
      if (providerId) socket.emit('join:provider', providerId);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    if (onBookingUpdate) {
      socket.on('booking:statusUpdated', onBookingUpdate);
    }
    if (onNotification) {
      socket.on('notification:new', onNotification);
    }

    return () => {
      if (bookingId) socket.emit('leave:booking', bookingId);
      socket.disconnect();
    };
  }, [bookingId, providerId]);

  return { connected, socket: socketRef.current };
}
