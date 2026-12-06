import mongoose from 'mongoose';
import { Service, SERVICE_CATEGORIES } from '../models/Service.js';
import { ProviderProfile } from '../models/ProviderProfile.js';
import { Review } from '../models/Review.js';

export async function getServices(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      city = '',
      sort = 'featured',
      featured,
      minPrice,
      maxPrice,
    } = req.query;

    const filter = { isActive: true };

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (city && city !== 'All Cities') {
      filter.city = new RegExp(`^${city.trim()}$`, 'i');
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { shortDescription: regex },
        { category: regex },
        { city: regex },
        { areas: regex },
      ];
    }

    let sortSpec = { isFeatured: -1, ratingAverage: -1, createdAt: -1 };
    if (sort === 'price_asc') sortSpec = { price: 1 };
    else if (sort === 'price_desc') sortSpec = { price: -1 };
    else if (sort === 'rating') sortSpec = { ratingAverage: -1, reviewCount: -1 };

    const services = await Service.find(filter)
      .populate('provider', 'fullName headline category city isVerified ratingAverage reviewCount completedJobs profilePhotoUrl startingPrice')
      .sort(sortSpec)
      .lean();

    return res.json({
      services,
      categories: SERVICE_CATEGORIES,
      total: services.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function getServiceById(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id.toLowerCase() };

    const service = await Service.findOne(query)
      .populate(
        'provider',
        'fullName headline bio category city serviceAreas experienceYears startingPrice isVerified verificationStatus ratingAverage reviewCount completedJobs availability profilePhotoUrl'
      )
      .lean();

    if (!service) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    const reviews = await Review.find({ service: service._id })
      .populate('customer', 'name city avatarUrl')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.json({ service, reviews });
  } catch (error) {
    next(error);
  }
}

export async function createService(req, res, next) {
  try {
    const providerProfile = await ProviderProfile.findOne({ user: req.user._id });
    if (!providerProfile) {
      return res.status(404).json({ message: 'Provider profile not found.' });
    }

    const {
      title,
      category,
      shortDescription,
      description,
      city,
      areas,
      price,
      durationMinutes,
      includedItems,
      availableSlots,
    } = req.body;

    if (!title || !category || !shortDescription || !description || !price) {
      return res.status(400).json({
        message: 'Title, category, short description, description, and price are required.',
      });
    }

    const baseSlug = String(title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const service = await Service.create({
      title: String(title).trim(),
      slug,
      category,
      shortDescription: String(shortDescription).trim(),
      description: String(description).trim(),
      provider: providerProfile._id,
      city: city || providerProfile.city || 'Lahore',
      areas: Array.isArray(areas) ? areas : providerProfile.serviceAreas,
      price: Number(price),
      durationMinutes: Number(durationMinutes) || 90,
      includedItems: Array.isArray(includedItems) ? includedItems : [],
      availableSlots:
        Array.isArray(availableSlots) && availableSlots.length
          ? availableSlots
          : providerProfile.availability?.slots,
    });

    return res.status(201).json({ service });
  } catch (error) {
    next(error);
  }
}
