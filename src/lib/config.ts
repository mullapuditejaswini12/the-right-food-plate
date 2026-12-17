/**
 * Centralized Configuration Module
 * 
 * This module provides all centralized business configuration
 * for the public enquiry-only website.
 */

const primaryPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE || '+91 9030938066';
const primaryEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'mullapuditejaswini12@gmail.com';

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',

  app: {
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },

  // Centralized Business Configuration
  business: {
    clinicName: 'The Right Food Plate',
    websiteName: 'The Right Food Plate',
    dietitianName: 'Dt. M. Tejaswini',
    qualification: 'Clinical Dietitian',
    consultationMode: 'Online Video Consultation',
    businessEmail: primaryEmail,
    businessPhone: primaryPhone,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || primaryPhone,
    consultationHours: {
      weekdays: 'Monday – Saturday',
      weekdaysTime: '9:00 AM – 5:00 PM'
    },
    address: '7-73, Satyanarayanapuram Colony, Prabhat Nagar Colony, Kothapet, Hyderabad, Telangana 500060, India',
    googleMapsLink: '', // future ready

    // Consultation Packages (informational display only)
    packages: [
      {
        id: '11111111-1111-1111-1111-111111111111',
        slug: 'basic-consultation',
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
        priceSuffix: '',
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        slug: 'weekly-consultation',
        name: 'Weekly Consultation',
        price: 699,
        priceSuffix: ' / Week',
        tagline: 'Structured weekly nutrition follow-up.',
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
        freebie: '',
      },
      {
        id: '33333333-3333-3333-3333-333333333333',
        slug: 'recommended-plan',
        name: 'Recommended Plan',
        price: 799,
        priceSuffix: '+',
        tagline: 'Personalized plan recommended after Basic Consultation.',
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
      },
      {
        id: '44444444-4444-4444-4444-444444444444',
        slug: 'monthly-consultation',
        name: 'Monthly Consultation',
        price: 1999,
        tagline: 'Comprehensive monthly transformation program.',
        badge: 'MOST POPULAR',
        priceSuffix: '',
        features: [
          'Everything from Weekly Consultation',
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
        freebie: '',
      }
    ],
  },

  social: {
    instagram: 'https://www.instagram.com/the_right_food_plate/',
    facebook: 'https://www.facebook.com/profile.php?id=61593353482674',
    youtube: 'https://www.youtube.com/@dietitianmullapuditejaswini'
  }
};
