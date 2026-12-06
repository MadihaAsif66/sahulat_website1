import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

export async function updateProfile(req, res, next) {
  try {
    const { name, phone, city, preferredLanguage } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ message: 'Name cannot be empty.' });
      }
      req.user.name = String(name).trim();
    }
    if (phone !== undefined) req.user.phone = String(phone).trim();
    if (city !== undefined) req.user.city = String(city).trim();
    if (preferredLanguage && ['en', 'ur'].includes(preferredLanguage)) {
      req.user.preferredLanguage = preferredLanguage;
    }

    await req.user.save();

    return res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        city: req.user.city,
        avatarUrl: req.user.avatarUrl,
        preferredLanguage: req.user.preferredLanguage,
        walletBalance: req.user.walletBalance,
        savedAddresses: req.user.savedAddresses,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function addSavedAddress(req, res, next) {
  try {
    const { label, street, area, city, notes = '', isDefault = false } = req.body;
    if (!label || !street || !area || !city) {
      return res.status(400).json({
        message: 'Address label, street, area, and city are required.',
      });
    }

    if (isDefault) {
      req.user.savedAddresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    req.user.savedAddresses.push({
      label: String(label).trim(),
      street: String(street).trim(),
      area: String(area).trim(),
      city: String(city).trim(),
      notes: String(notes).trim(),
      isDefault: Boolean(isDefault) || req.user.savedAddresses.length === 0,
    });

    await req.user.save();
    return res.status(201).json({ savedAddresses: req.user.savedAddresses });
  } catch (error) {
    next(error);
  }
}

export async function deleteSavedAddress(req, res, next) {
  try {
    const { addressId } = req.params;
    const beforeCount = req.user.savedAddresses.length;
    req.user.savedAddresses = req.user.savedAddresses.filter(
      (addr) => addr._id.toString() !== addressId
    );

    if (req.user.savedAddresses.length === beforeCount) {
      return res.status(404).json({ message: 'Saved address not found.' });
    }

    await req.user.save();
    return res.json({ savedAddresses: req.user.savedAddresses });
  } catch (error) {
    next(error);
  }
}

export async function getNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    return res.json({ notifications });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const { id } = req.params;
    if (id === 'all') {
      await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
      return res.json({ message: 'All notifications marked as read.' });
    }

    const updated = await Notification.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Notification not found.' });
    }
    return res.json({ notification: updated });
  } catch (error) {
    next(error);
  }
}
