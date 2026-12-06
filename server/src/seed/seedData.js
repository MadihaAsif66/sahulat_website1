import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { ProviderProfile } from '../models/ProviderProfile.js';
import { Service } from '../models/Service.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { WalletTransaction } from '../models/WalletTransaction.js';
import { Notification } from '../models/Notification.js';

dotenv.config();

const PROVIDERS_SEED = [
  {
    name: 'Ayesha Siddiqui',
    email: 'ayesha.cleaning@sahulat.pk',
    phone: '+92 300 4128890',
    city: 'Lahore',
    category: 'Home Cleaning',
    headline: 'Deep Home Sanitization & Post-Renovation Specialist',
    bio: 'Leading an all-women trained home care team across DHA and Gulberg with eco-safe cleaning products and punctual arrival guarantees.',
    serviceAreas: ['DHA Phase 5', 'DHA Phase 6', 'Gulberg III', 'Model Town'],
    experienceYears: 6,
    startingPrice: 2800,
    ratingAverage: 4.9,
    reviewCount: 48,
    completedJobs: 186,
    serviceTitle: 'Complete Deep Home Cleaning (Up to 10 Marla)',
    serviceShort: 'Thorough room-by-room deep cleaning, kitchen degreasing, and bathroom sanitization.',
    serviceDesc:
      'Comprehensive home deep cleaning performed by a verified two-person team using hospital-grade non-toxic disinfectants. Includes floor scrubbing, kitchen hood & cabinet exterior degreasing, bathroom descaling, and window glass detailing.',
    servicePrice: 3200,
    durationMinutes: 180,
    includedItems: [
      'All living rooms, bedrooms, and kitchen surfaces',
      'Bathroom tile descaling & mirror polishing',
      'Eco-friendly disinfectants and microfiber equipment included',
    ],
  },
  {
    name: 'Bilal Ahmed Qureshi',
    email: 'bilal.electric@sahulat.pk',
    phone: '+92 321 5541209',
    city: 'Lahore',
    category: 'Electrician',
    headline: 'Certified Electrician — UPS, DB Box & Smart Wiring',
    bio: 'WAPDA-certified technician with 9 years of residential and studio troubleshooting experience, specializing in inverter/UPS changeover and surge protection.',
    serviceAreas: ['Johar Town', 'Wapda Town', 'Bahria Town', 'Gulberg'],
    experienceYears: 9,
    startingPrice: 1400,
    ratingAverage: 4.8,
    reviewCount: 64,
    completedJobs: 240,
    serviceTitle: 'UPS / Inverter Setup & Electrical Diagnostics',
    serviceShort: 'Safe circuit fault finding, breaker replacement, and UPS/solar changeover inspection.',
    serviceDesc:
      'Complete home electrical safety diagnostics including distribution board inspection, earthing verification, breaker replacement, and clean UPS/inverter load balancing for uninterrupted power.',
    servicePrice: 1600,
    durationMinutes: 90,
    includedItems: [
      'Full distribution board thermal & voltage inspection',
      'Fault isolation and switchboard repair',
      '14-day workmanship guarantee',
    ],
  },
  {
    name: 'Tariq Mahmood',
    email: 'tariq.plumbing@sahulat.pk',
    phone: '+92 333 9823410',
    city: 'Islamabad',
    category: 'Plumbing',
    headline: 'Master Plumber — Leak Detection, Geysers & Motor Pumps',
    bio: 'Serving Islamabad sectors F-6 to F-11 and Bahria Enclave with clean, non-destructive pipe diagnostics and water motor servicing.',
    serviceAreas: ['F-7', 'F-10', 'F-11', 'E-11', 'G-11'],
    experienceYears: 11,
    startingPrice: 1500,
    ratingAverage: 4.9,
    reviewCount: 52,
    completedJobs: 215,
    serviceTitle: 'Leakage Repair, Mixer Fitting & Water Motor Service',
    serviceShort: 'Precision pipe leak fixing, bathroom mixer installation, and water pump pressure tuning.',
    serviceDesc:
      'Fast and tidy plumbing repair covering concealed pipe pressure checks, sink/commode fittings, geyser thermostat checks, and rooftop water motor servicing.',
    servicePrice: 1800,
    durationMinutes: 90,
    includedItems: [
      'Moisture & pressure leak check',
      'Washer, seal, and valve replacement labor',
      'Zero-mess cleanup after completion',
    ],
  },
  {
    name: 'Kamran Raza',
    email: 'kamran.ac@sahulat.pk',
    phone: '+92 301 7762104',
    city: 'Karachi',
    category: 'AC Repair',
    headline: 'Inverter AC Master Technician — Gas Refill & Jet Wash',
    bio: 'Specialist in DC inverter split ACs (Gree, Haier, Dawlance, Kenwood) across Clifton, DHA Karachi, and PECHS.',
    serviceAreas: ['Clifton', 'DHA Phase 6', 'PECHS', 'Gulshan-e-Iqbal'],
    experienceYears: 8,
    startingPrice: 2200,
    ratingAverage: 4.9,
    reviewCount: 79,
    completedJobs: 312,
    serviceTitle: 'Inverter Split AC Master Jet Service & Gas Check',
    serviceShort: 'High-pressure indoor/outdoor coil wash, drain flush, and refrigerant pressure test.',
    serviceDesc:
      'Restores cooling efficiency and lowers electricity consumption by up to 25%. Includes protective waterproof jacket wash, blower wheel cleaning, outdoor condenser descaling, and R410A/R32 pressure diagnostics.',
    servicePrice: 2400,
    durationMinutes: 90,
    includedItems: [
      'Waterproof indoor coil pressure wash',
      'Outdoor condenser & drain pipe flush',
      'Ampere & refrigerant pressure report',
    ],
  },
  {
    name: 'Dr. Sana Farooq',
    email: 'sana.care@sahulat.pk',
    phone: '+92 345 8120934',
    city: 'Islamabad',
    category: 'Healthcare',
    headline: 'PMDC-Licensed Home Physician & Senior Care Consultations',
    bio: 'Providing calm, attentive home medical visits, vitals monitoring, IV/drip coordination, and post-discharge elder care across Islamabad.',
    serviceAreas: ['F-6', 'F-7', 'F-8', 'G-9', 'DHA Islamabad'],
    experienceYears: 7,
    startingPrice: 3500,
    ratingAverage: 5.0,
    reviewCount: 41,
    completedJobs: 129,
    serviceTitle: 'At-Home General Physician Consultation & Vitals Check',
    serviceShort: '45-minute home doctor visit with blood pressure, glucose, SpO2, and care plan.',
    serviceDesc:
      'Skip crowded waiting rooms. Receive a unhurried medical evaluation at home including full vitals screening, medication review, and digital prescription notes.',
    servicePrice: 3500,
    durationMinutes: 60,
    includedItems: [
      'Complete vitals check (BP, pulse, temperature, SpO2, sugar)',
      'Digital consultation summary',
      'Follow-up coordination notes',
    ],
  },
  {
    name: 'Zainab Mansoor',
    email: 'zainab.beauty@sahulat.pk',
    phone: '+92 312 6640981',
    city: 'Karachi',
    category: 'Beauty & Wellness',
    headline: 'Luxury Bridal, Salon-at-Home & Therapeutic Massage Artist',
    bio: 'Trained aesthetician offering hygienic salon-at-home facials, mani-pedi, and event styling using sealed single-use kits.',
    serviceAreas: ['DHA Phase 5', 'Clifton', 'Bahadurabad', 'PECHS'],
    experienceYears: 5,
    startingPrice: 2500,
    ratingAverage: 4.9,
    reviewCount: 57,
    completedJobs: 174,
    serviceTitle: 'Signature Hydra-Glow Facial & Mani-Pedi at Home',
    serviceShort: 'Relaxing salon-grade skincare ritual with sealed organic kits and zero travel hassle.',
    serviceDesc:
      'Turn your living space into a calm wellness studio. Features gentle exfoliation, hydrating serum infusion, shoulder relaxation massage, and hygienic manicure/pedicure.',
    servicePrice: 3800,
    durationMinutes: 120,
    includedItems: [
      'Sealed single-use hygiene kit',
      'Deep cleansing & botanical hydration mask',
      'Classic manicure & pedicure finish',
    ],
  },
  {
    name: 'Hamza Tariq Khan',
    email: 'hamza.tutor@sahulat.pk',
    phone: '+92 334 2298741',
    city: 'Lahore',
    category: 'Tutoring',
    headline: 'O/A Level Mathematics, Physics & Coding Mentor (LUMS Grad)',
    bio: 'Helping Cambridge O/A Level and FSc students master core concepts through structured past-paper drills and weekly progress tracking.',
    serviceAreas: ['DHA Phase 4', 'DHA Phase 5', 'Gulberg', 'Cavalry Ground'],
    experienceYears: 5,
    startingPrice: 2000,
    ratingAverage: 4.8,
    reviewCount: 33,
    completedJobs: 118,
    serviceTitle: 'O/A Level Math & Physics 1-on-1 Home Coaching',
    serviceShort: '90-minute personalized concept mastery session with Cambridge past-paper worksheets.',
    serviceDesc:
      'Tailored in-home academic coaching focused on exam technique, formula intuition, and step-by-step problem solving for Cambridge and local board students.',
    servicePrice: 2200,
    durationMinutes: 90,
    includedItems: [
      'Diagnostic topic assessment',
      'Printed past-paper practice pack',
      'Parent progress feedback summary',
    ],
  },
  {
    name: 'Usman Ghani',
    email: 'usman.maintenance@sahulat.pk',
    phone: '+92 322 9014472',
    city: 'Karachi',
    category: 'Home Maintenance',
    headline: 'Carpentry, Door Alignment, Paint Touch-Ups & Handyman',
    bio: 'Reliable all-round home maintenance craftsman for furniture assembly, hinge repair, curtain rods, and wall mounting.',
    serviceAreas: ['PECHS', 'Gulshan', 'DHA', 'North Nazimabad'],
    experienceYears: 10,
    startingPrice: 1300,
    ratingAverage: 4.7,
    reviewCount: 44,
    completedJobs: 195,
    serviceTitle: 'Complete Home Handyman & Carpentry Visit (2 Hours)',
    serviceShort: 'Door locks, cabinet hinges, TV wall mounting, and precision carpentry fixes.',
    serviceDesc:
      'Knock out your entire home repair checklist in one visit. Covers wardrobe hinges, door locks, shelving installation, and minor sealant or touch-up work.',
    servicePrice: 1700,
    durationMinutes: 120,
    includedItems: [
      '2 hours of skilled handyman labor',
      'Laser-leveled drilling & mounting',
      'Basic screws and wall plugs included',
    ],
  },
];

async function seed() {
  await connectDB();

  await Promise.all([
    Notification.deleteMany({}),
    WalletTransaction.deleteMany({}),
    Review.deleteMany({}),
    Booking.deleteMany({}),
    Service.deleteMany({}),
    ProviderProfile.deleteMany({}),
    User.deleteMany({}),
  ]);

  const customerUser = await User.create({
    name: 'Hira Naveed',
    email: 'customer@sahulat.pk',
    password: 'Password123!',
    phone: '+92 300 8451122',
    role: 'customer',
    city: 'Lahore',
    walletBalance: 12500,
    savedAddresses: [
      {
        label: 'Home',
        street: 'House 42-B, Street 9, Sector Z',
        area: 'DHA Phase 5',
        city: 'Lahore',
        notes: 'Green gate beside the corner park',
        isDefault: true,
      },
      {
        label: 'Parents Home',
        street: '18-C, Main Boulevard',
        area: 'Gulberg III',
        city: 'Lahore',
        notes: 'Ring bell at main portico',
        isDefault: false,
      },
    ],
  });

  const createdProviders = [];
  const createdServices = [];

  for (let i = 0; i < PROVIDERS_SEED.length; i += 1) {
    const item = PROVIDERS_SEED[i];
    const providerUser = await User.create({
      name: item.name,
      email: item.email,
      password: 'Password123!',
      phone: item.phone,
      role: 'provider',
      city: item.city,
      walletBalance: 8500,
    });

    const profile = await ProviderProfile.create({
      user: providerUser._id,
      fullName: item.name,
      headline: item.headline,
      bio: item.bio,
      category: item.category,
      city: item.city,
      serviceAreas: item.serviceAreas,
      experienceYears: item.experienceYears,
      startingPrice: item.startingPrice,
      verificationStatus: 'approved',
      isVerified: true,
      cnicNumber: `35202-${1000000 + i * 111111}-1`,
      ratingAverage: item.ratingAverage,
      reviewCount: item.reviewCount,
      completedJobs: item.completedJobs,
    });

    const slug = item.serviceTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const service = await Service.create({
      title: item.serviceTitle,
      slug,
      category: item.category,
      shortDescription: item.serviceShort,
      description: item.serviceDesc,
      provider: profile._id,
      city: item.city,
      areas: item.serviceAreas,
      price: item.servicePrice,
      durationMinutes: item.durationMinutes,
      includedItems: item.includedItems,
      ratingAverage: item.ratingAverage,
      reviewCount: item.reviewCount,
      isFeatured: true,
      isActive: true,
    });

    createdProviders.push(profile);
    createdServices.push(service);
  }

  // Seed initial wallet credit & a live active booking + completed booking for customer demo
  await WalletTransaction.create({
    user: customerUser._id,
    type: 'credit',
    amount: 12500,
    balanceAfter: 12500,
    description: 'Initial Sahulat Wallet funding (Seeded Demo Account)',
    referenceCode: 'TOP-SEED2026',
    paymentChannel: 'Sandbox Top-Up',
    status: 'Completed',
  });

  const activeBooking = await Booking.create({
    trackingNumber: 'SHL-26A91F',
    customer: customerUser._id,
    provider: createdProviders[0]._id,
    service: createdServices[0]._id,
    scheduledDate: '2026-12-07',
    timeSlot: '11:30 AM - 01:30 PM',
    address: {
      label: 'Home',
      street: 'House 42-B, Street 9, Sector Z',
      area: 'DHA Phase 5',
      city: 'Lahore',
    },
    instructions: 'Please bring extra eco-safe glass cleaner for lounge windows.',
    price: createdServices[0].price,
    platformFee: 150,
    totalAmount: createdServices[0].price + 150,
    status: 'On the way',
    paymentMethod: 'Wallet',
    paymentStatus: 'Unpaid',
    statusHistory: [
      {
        status: 'Requested',
        note: 'Booking submitted by customer.',
        updatedBy: customerUser._id,
      },
      {
        status: 'Accepted',
        note: 'Ayesha Siddiqui confirmed your time slot.',
        updatedBy: createdProviders[0].user,
      },
      {
        status: 'On the way',
        note: 'Provider team departed for DHA Phase 5.',
        updatedBy: createdProviders[0].user,
      },
    ],
  });

  const completedBooking = await Booking.create({
    trackingNumber: 'SHL-26B40E',
    customer: customerUser._id,
    provider: createdProviders[1]._id,
    service: createdServices[1]._id,
    scheduledDate: '2026-12-01',
    timeSlot: '02:30 PM - 04:30 PM',
    address: {
      label: 'Home',
      street: 'House 42-B, Street 9, Sector Z',
      area: 'DHA Phase 5',
      city: 'Lahore',
    },
    instructions: 'UPS changeover switch sparks occasionally.',
    price: createdServices[1].price,
    platformFee: 150,
    totalAmount: createdServices[1].price + 150,
    status: 'Completed',
    paymentMethod: 'Wallet',
    paymentStatus: 'Paid',
    reviewSubmitted: true,
    statusHistory: [
      { status: 'Requested', note: 'Booking submitted by customer.', updatedBy: customerUser._id },
      { status: 'Accepted', note: 'Provider accepted the request.', updatedBy: createdProviders[1].user },
      { status: 'On the way', note: 'Technician en route.', updatedBy: createdProviders[1].user },
      { status: 'In Progress', note: 'Inspecting DB box & UPS wiring.', updatedBy: createdProviders[1].user },
      { status: 'Completed', note: 'Breaker replaced and load balanced.', updatedBy: createdProviders[1].user },
    ],
  });

  await Review.create({
    booking: completedBooking._id,
    service: createdServices[1]._id,
    provider: createdProviders[1]._id,
    customer: customerUser._id,
    rating: 5,
    comment: 'Very punctual and explained the UPS wiring issue clearly. Neat work!',
  });

  await Notification.create({
    user: customerUser._id,
    title: 'Provider On the Way',
    message: `Ayesha Siddiqui is on the way for booking ${activeBooking.trackingNumber}.`,
    type: 'booking',
    relatedBooking: activeBooking._id,
  });

  console.log('SAHULAT seed completed successfully.');
  console.log(`Seeded ${createdProviders.length} providers, ${createdServices.length} services, and demo accounts.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
