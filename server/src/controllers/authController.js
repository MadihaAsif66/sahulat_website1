import { User } from '../models/User.js';
import { ProviderProfile } from '../models/ProviderProfile.js';
import { signToken } from '../middleware/authMiddleware.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    city: user.city,
    avatarUrl: user.avatarUrl,
    preferredLanguage: user.preferredLanguage,
    walletBalance: user.walletBalance,
    savedAddresses: user.savedAddresses,
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      phone = '',
      role = 'customer',
      city = 'Lahore',
      category = 'Home Cleaning',
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const allowedRole = role === 'provider' ? 'provider' : 'customer';
    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      phone: String(phone).trim(),
      role: allowedRole,
      city: String(city).trim() || 'Lahore',
    });

    let providerProfile = null;
    if (allowedRole === 'provider') {
      providerProfile = await ProviderProfile.create({
        user: user._id,
        fullName: user.name,
        category,
        city: user.city,
        verificationStatus: 'not_submitted',
        isVerified: false,
      });
    }

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
      providerProfile,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const matches = await user.comparePassword(password);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    let providerProfile = null;
    if (user.role === 'provider') {
      providerProfile = await ProviderProfile.findOne({ user: user._id });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: sanitizeUser(user),
      providerProfile,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    let providerProfile = null;
    if (req.user.role === 'provider') {
      providerProfile = await ProviderProfile.findOne({ user: req.user._id });
    }
    return res.json({
      user: sanitizeUser(req.user),
      providerProfile,
    });
  } catch (error) {
    next(error);
  }
}

export function logout(_req, res) {
  return res.json({ message: 'Logged out successfully.' });
}
