/**
 * Centralized Configuration Module
 * 
 * This module ensures all environment variables are loaded and strongly typed.
 * It provides sensible fallbacks for local development, preventing runtime crashes
 * due to missing configuration, while allowing strict enforcement in production.
 */

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',

  app: {
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== 'false', // Default to true unless explicitly disabled
  },

  admin: {
    username: process.env.ADMIN_USERNAME || '',
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
  },

  session: {
    // Secret for signing cookies
    secret: process.env.SESSION_SECRET || '',
    // 1 week duration in seconds
    maxAge: 60 * 60 * 24 * 7,
  },

  database: {
    // Path for the local JSON repository
    path: process.env.DATABASE_PATH || '.data/db.json',
    // URL for the future PostgreSQL repository
    url: process.env.DATABASE_URL || '',
  },

  // Future external API integrations
  notifications: {
    resendApiKey: process.env.RESEND_API_KEY || '',
    whatsappApiKey: process.env.WHATSAPP_API_KEY || '',
  },
  
  payments: {
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },

  // Centralized Business Configuration
  business: {
    clinicName: 'The Right Food Plate',
    websiteName: 'The Right Food Plate',
    dietitianName: 'Dt. M. Tejaswini',
    qualification: 'Clinical Dietitian',
    consultationMode: 'Online Video Consultation',
    businessEmail: process.env.CONTACT_EMAIL || 'care@therightfoodplate.in',
    businessPhone: process.env.CONTACT_PHONE || '+91 9030938066',
    whatsappNumber: process.env.CONTACT_WHATSAPP || '+91 9030938066',
    consultationHours: {
      weekdays: 'Monday – Saturday',
      weekdaysTime: '9:00 AM – 5:00 PM'
    },
    address: '7-73, Satyanarayanapuram Colony, Prabhat Nagar Colony, Kothapet, Hyderabad, Telangana 500060, India', // future ready
    googleMapsLink: '', // future ready
    bookingUrl: '#book',
    googleReviewUrl: '', // future ready

    // Booking Engine Configuration
    bookingBufferMinutes: 30, // Minimum lead time before a slot can be booked
    slotReservationMinutes: 15, // Lock duration for pending payments
    invoicePrefix: 'INV',
    bookingPrefix: 'BKG',
    receiptPrefix: 'RCP',

    // Intelligent Pricing & Consultation Packages
    packages: [
      {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'Basic Consultation',
        price: 499,
        tagline: 'Perfect for first-time consultations.',
        badge: '',
        features: [
          '30–45 Minute Online Video Consultation',
          'Complete Health Assessment',
          'Nutrition & Lifestyle Assessment',
          'Goal Discussion',
          'Personalized Nutrition Guidance',
          'Doubt Clarification'
        ],
        freebie: 'FREE One Week Starter Meal Guide',
        ctaLabel: 'Book Consultation'
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        name: 'Weekly Wellness Program',
        price: 699,
        priceSuffix: ' / Week',
        tagline: 'Stay accountable every week.',
        badge: '',
        features: [
          'Everything from Basic Consultation',
          'Weekly Progress Tracking',
          'Weekly Diet Adjustments',
          'WhatsApp Guidance (Business Hours)',
          'Weekly Review',
          'Motivation & Accountability',
          'Habit Coaching',
          'Grocery Planning',
          'Healthy Recipes'
        ],
        ctaLabel: 'Start Weekly Coaching'
      },
      {
        id: '33333333-3333-3333-3333-333333333333',
        name: 'Personalized Diet Plan',
        price: 799,
        priceSuffix: '+',
        tagline: 'Final recommendation and pricing determined after consultation.',
        badge: 'Doctor Recommended',
        features: [
          'Customized Diet Plan',
          'Meal Timings',
          'Portion Guide',
          'Indian Food Alternatives',
          'Grocery Suggestions',
          'Healthy Recipes',
          'Food Swaps',
          'Vegetarian / Non Vegetarian Customization',
          'One Diet Plan Revision'
        ],
        freebie: 'Starting from ₹799',
        ctaLabel: 'Book Consultation First'
      },
      {
        id: '44444444-4444-4444-4444-444444444444',
        name: 'Monthly Transformation Program',
        price: 1999,
        tagline: '',
        badge: 'MOST POPULAR',
        features: [
          'Everything from Weekly Program',
          'Four Weeks Personalized Coaching',
          'Weekly Video Follow-up',
          'Unlimited Diet Adjustments',
          'Weight Tracking',
          'Measurements Tracking',
          'Meal Planning',
          'Eating Out Guidance',
          'Festival Diet Guidance',
          'Travel Nutrition Guidance',
          'Priority WhatsApp Support',
          'Monthly Progress Report'
        ],
        ctaLabel: 'Start Your Transformation'
      }
    ],
    addons: []
  },

  social: {
    instagram: 'https://www.instagram.com/the_right_food_plate/',
    facebook: 'https://www.facebook.com/profile.php?id=61593353482674',
    youtube: 'https://www.youtube.com/@dietitianmullapuditejaswini'
  }
};
