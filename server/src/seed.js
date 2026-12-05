// Seeds the database with demo users, destinations, packages, bookings, a trip and reviews.
// WARNING: clears existing data. Run with: npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Destination from './models/Destination.js';
import Package from './models/Package.js';
import Trip from './models/Trip.js';
import ItineraryItem from './models/ItineraryItem.js';
import Booking from './models/Booking.js';
import Review from './models/Review.js';
import Notification from './models/Notification.js';
import { slugify } from './utils/helpers.js';
import { toDay } from './utils/availability.js';

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;
const daysFromNow = (n) => toDay(new Date(Date.now() + n * 86400000));

const destinations = [
  { name: 'Goa', country: 'India', state: 'Goa', category: 'Beach', bestSeason: 'November – February', isFeatured: true,
    images: [img('photo-1512343879784-a960bf40e7f2')], highlights: ['Baga & Calangute beaches', 'Old Goa churches', 'Dudhsagar Falls', 'Night markets'],
    description: 'Sun-kissed beaches, Portuguese-era architecture, seafood shacks and a laid-back vibe make Goa India\'s favourite coastal escape.' },
  { name: 'Agra', country: 'India', state: 'Uttar Pradesh', category: 'Heritage', bestSeason: 'October – March', isFeatured: true,
    images: [img('photo-1564507592333-c60657eea523')], highlights: ['Taj Mahal at sunrise', 'Agra Fort', 'Fatehpur Sikri', 'Mehtab Bagh'],
    description: 'Home of the Taj Mahal, Agra is a living museum of Mughal architecture, gardens and history along the Yamuna river.' },
  { name: 'Jaipur', country: 'India', state: 'Rajasthan', category: 'Heritage', bestSeason: 'October – March', isFeatured: true,
    images: [img('photo-1599661046289-e31897846e41')], highlights: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Johari Bazaar'],
    description: 'The Pink City blends royal palaces, hilltop forts and colourful bazaars – the perfect introduction to Rajasthan.' },
  { name: 'Kerala Backwaters', country: 'India', state: 'Kerala', category: 'Beach', bestSeason: 'September – March', isFeatured: true,
    images: [img('photo-1602216056096-3b40cc0c9944')], highlights: ['Alleppey houseboats', 'Kumarakom bird sanctuary', 'Ayurveda retreats'],
    description: 'Drift through palm-fringed canals on a traditional houseboat and experience the slow, green rhythm of God\'s Own Country.' },
  { name: 'Ladakh', country: 'India', state: 'Ladakh', category: 'Mountains', bestSeason: 'June – September', isFeatured: true,
    images: [img('photo-1581793745862-99fde7fa73d2')], highlights: ['Pangong Lake', 'Khardung La pass', 'Nubra Valley', 'Thiksey Monastery'],
    description: 'High-altitude desert, turquoise lakes and ancient monasteries – Ladakh is a bucket-list road trip for adventurers.' },
  { name: 'Varanasi', country: 'India', state: 'Uttar Pradesh', category: 'Spiritual', bestSeason: 'October – March',
    images: [img('photo-1561361513-2d000a50f0dc')], highlights: ['Ganga Aarti at Dashashwamedh Ghat', 'Sunrise boat ride', 'Sarnath'],
    description: 'One of the world\'s oldest living cities, Varanasi is famous for its ghats, evening aarti and spiritual energy.' },
  { name: 'Ranthambore', country: 'India', state: 'Rajasthan', category: 'Wildlife', bestSeason: 'October – June',
    images: [img('photo-1561731216-c3a4d99437d5')], highlights: ['Tiger safari', 'Ranthambore Fort', 'Padam Talao lake'],
    description: 'Spot Bengal tigers in the wild among ancient ruins in one of India\'s most famous national parks.' },
  { name: 'Bali', country: 'Indonesia', category: 'Beach', bestSeason: 'April – October', isFeatured: true,
    images: [img('photo-1537996194471-e657df975ab4')], highlights: ['Ubud rice terraces', 'Uluwatu temple', 'Nusa Penida', 'Surfing in Canggu'],
    description: 'Temples, rice terraces, surf beaches and wellness retreats – Bali offers something for every kind of traveller.' },
  { name: 'Dubai', country: 'United Arab Emirates', category: 'City', bestSeason: 'November – March',
    images: [img('photo-1512453979798-5ea266f8880c')], highlights: ['Burj Khalifa', 'Desert safari', 'Dubai Mall', 'Dhow cruise'],
    description: 'Futuristic skyline, luxury shopping and golden desert adventures in the Middle East\'s most dazzling city.' },
  { name: 'Swiss Alps', country: 'Switzerland', category: 'Mountains', bestSeason: 'June – September, December – March',
    images: [img('photo-1530122037265-a5f1f91d3b99')], highlights: ['Jungfraujoch', 'Interlaken', 'Lake Lucerne', 'Glacier Express'],
    description: 'Snow-capped peaks, scenic trains and storybook villages – the Swiss Alps are stunning in every season.' },
  { name: 'Paris', country: 'France', category: 'City', bestSeason: 'April – June, September – October',
    images: [img('photo-1502602898657-3e91760cbb34')], highlights: ['Eiffel Tower', 'Louvre Museum', 'Seine river cruise', 'Montmartre'],
    description: 'Art, fashion, cafés and iconic landmarks – Paris is the timeless city of lights and romance.' },
];

async function run() {
  await connectDB();
  console.log('Clearing old data…');
  await Promise.all([User, Destination, Package, Trip, ItineraryItem, Booking, Review, Notification].map((m) => m.deleteMany({})));

  // Users (passwords are hashed by the User model's pre-save hook)
  const [admin, provider1, provider2, traveller1, traveller2] = await User.create([
    { name: 'Asha Admin', email: 'admin@wanderly.com', password: 'Admin@123', role: 'admin' },
    { name: 'Rahul Mehta', email: 'provider@wanderly.com', password: 'Provider@123', role: 'provider', companyName: 'Horizon Holidays', phone: '9876543210' },
    { name: 'Sara Khan', email: 'provider2@wanderly.com', password: 'Provider@123', role: 'provider', companyName: 'Global Trails', phone: '9811122233' },
    { name: 'Priya Sharma', email: 'traveller@wanderly.com', password: 'Traveller@123', role: 'traveller', phone: '9000011111',
      bio: 'Weekend explorer and street-food lover.', preferences: { travelStyle: 'comfort', interests: ['Beaches', 'Food', 'Heritage'] } },
    { name: 'Aman Verma', email: 'traveller2@wanderly.com', password: 'Traveller@123', role: 'traveller', phone: '9000022222' },
  ]);

  const dests = await Destination.insertMany(destinations.map((d) => ({ ...d, slug: slugify(d.name), createdBy: admin._id })));
  const D = Object.fromEntries(dests.map((d) => [d.name, d]));

  const window = { availableFrom: daysFromNow(-60), availableTo: daysFromNow(365) };
  const P = (provider, dest, data) => ({ provider: provider._id, destination: D[dest]._id, images: D[dest].images, ...window, ...data });

  const packages = await Package.insertMany([
    P(provider1, 'Goa', { title: 'Goa Beach Bliss – 4N/5D', type: 'Tour', durationDays: 5, price: 18999, capacity: 20,
      description: 'Five relaxed days covering North & South Goa beaches, a sunset river cruise and a heritage walk in Old Goa.',
      inclusions: ['4 nights 3★ beach resort', 'Daily breakfast', 'Airport transfers', 'Sunset cruise'], exclusions: ['Flights', 'Lunch & dinner'] }),
    P(provider1, 'Jaipur', { title: 'Royal Jaipur Heritage Tour', type: 'Tour', durationDays: 3, price: 12499, capacity: 15,
      description: 'Explore Amber Fort, City Palace and Hawa Mahal with an expert guide, plus a traditional Rajasthani dinner.',
      inclusions: ['2 nights heritage hotel', 'Breakfast', 'AC cab', 'Guide & entry tickets'], exclusions: ['Personal expenses'] }),
    P(provider1, 'Agra', { title: 'Taj Mahal Sunrise Day Trip', type: 'Activity', durationDays: 1, price: 3499, capacity: 25,
      description: 'Beat the crowds with a sunrise visit to the Taj Mahal followed by Agra Fort and a Mughlai lunch.',
      inclusions: ['AC transport', 'Guide', 'Entry tickets', 'Lunch'], exclusions: ['Camera fees'] }),
    P(provider1, 'Kerala Backwaters', { title: 'Alleppey Houseboat Stay', type: 'Hotel', durationDays: 2, price: 9999, capacity: 8,
      description: 'Overnight on a private Kettuvallam houseboat with Kerala meals cooked on board while cruising the backwaters.',
      inclusions: ['1 night private houseboat', 'All meals', 'Cruise'], exclusions: ['Transfers'] }),
    P(provider1, 'Ladakh', { title: 'Leh–Ladakh Bike Expedition', type: 'Tour', durationDays: 8, price: 32999, capacity: 12,
      description: 'Ride Royal Enfields through Khardung La, Nubra Valley and Pangong Lake with a backup vehicle and mechanic.',
      inclusions: ['Bike & fuel', 'Camps & hotels', 'Breakfast & dinner', 'Inner-line permits'], exclusions: ['Flights to Leh', 'Riding gear'] }),
    P(provider2, 'Bali', { title: 'Bali Honeymoon Escape', type: 'Tour', durationDays: 6, price: 54999, capacity: 10,
      description: 'Private pool villa in Ubud, a candlelight beach dinner, Nusa Penida day trip and Kintamani volcano tour.',
      inclusions: ['5 nights villa', 'Breakfast', 'Private transfers', 'Nusa Penida tour'], exclusions: ['Flights', 'Visa on arrival'] }),
    P(provider2, 'Dubai', { title: 'Dubai City & Desert Safari', type: 'Tour', durationDays: 5, price: 46999, capacity: 18,
      description: 'Burj Khalifa At The Top, dhow cruise dinner, Dubai Mall and an evening desert safari with BBQ dinner.',
      inclusions: ['4 nights 4★ hotel', 'Breakfast', 'Desert safari', 'Burj Khalifa tickets'], exclusions: ['Flights', 'Visa'] }),
    P(provider2, 'Swiss Alps', { title: 'Swiss Alps Explorer', type: 'Tour', durationDays: 7, price: 149999, capacity: 12,
      description: 'Interlaken, Jungfraujoch – Top of Europe, Lucerne and a scenic Glacier Express ride across the Alps.',
      inclusions: ['6 nights hotels', 'Swiss Travel Pass', 'Jungfraujoch excursion', 'Breakfast'], exclusions: ['Flights', 'Schengen visa'] }),
    P(provider2, 'Paris', { title: 'Paris in 4 Days', type: 'Tour', durationDays: 4, price: 89999, capacity: 14,
      description: 'Eiffel Tower summit, Louvre skip-the-line tour, Seine cruise and a half-day trip to Versailles.',
      inclusions: ['3 nights hotel', 'Breakfast', 'Museum passes', 'Seine cruise'], exclusions: ['Flights', 'Visa'] }),
    P(provider1, 'Varanasi', { title: 'Varanasi Ghats & Ganga Aarti', type: 'Activity', durationDays: 2, price: 5999, capacity: 20,
      description: 'Sunrise boat ride, old city walk, Sarnath visit and front-row seats at the evening Ganga Aarti.',
      inclusions: ['1 night stay', 'Boat ride', 'Guide', 'Breakfast'], exclusions: ['Lunch & dinner'] }),
    P(provider2, 'Ranthambore', { title: 'Ranthambore Tiger Safari Weekend', type: 'Activity', durationDays: 2, price: 11999, capacity: 6,
      description: 'Two jeep safaris in the core zones with a naturalist, plus a stay at a jungle lodge.',
      inclusions: ['1 night jungle lodge', '2 jeep safaris', 'All meals'], exclusions: ['Camera fees'] }),
  ]);
  const K = Object.fromEntries(packages.map((p) => [p.title, p]));

  // Bookings in different states to make dashboards meaningful.
  const mk = (user, pkg, day, travellers, status, paid, extra = {}) => ({
    user: user._id, package: pkg._id, provider: pkg.provider, travelDate: daysFromNow(day), travellers,
    contactName: user.name, contactPhone: user.phone || '9000000000', unitPrice: pkg.price, total: pkg.price * travellers,
    status, paymentStatus: paid ? 'paid' : 'unpaid', paymentRef: paid ? 'TEST-CARD-SEED' : undefined, paidAt: paid ? new Date() : undefined, ...extra,
  });
  const bookings = [];
  for (const b of [
    mk(traveller1, K['Goa Beach Bliss – 4N/5D'], 20, 2, 'confirmed', true),
    mk(traveller1, K['Royal Jaipur Heritage Tour'], -30, 2, 'completed', true, { reviewed: true }),
    mk(traveller1, K['Alleppey Houseboat Stay'], -10, 2, 'completed', true),
    mk(traveller1, K['Leh–Ladakh Bike Expedition'], 45, 1, 'pending', true),
    mk(traveller2, K['Bali Honeymoon Escape'], 30, 2, 'pending', false),
    mk(traveller2, K['Dubai City & Desert Safari'], 15, 3, 'confirmed', true),
    mk(traveller2, K['Taj Mahal Sunrise Day Trip'], -5, 4, 'completed', true, { reviewed: true }),
    mk(traveller2, K['Paris in 4 Days'], 60, 2, 'rejected', false, { statusNote: 'Group departure not available on this date' }),
  ]) bookings.push(await Booking.create(b));

  await Review.create([
    { user: traveller1._id, package: K['Royal Jaipur Heritage Tour']._id, booking: bookings[1]._id, rating: 5,
      comment: 'Fantastic guide and the heritage hotel was beautiful. Amber Fort at golden hour was magical!' },
    { user: traveller2._id, package: K['Taj Mahal Sunrise Day Trip']._id, booking: bookings[6]._id, rating: 4,
      comment: 'Early start but totally worth it – very few crowds at sunrise. Lunch could be better.' },
  ]);
  await Review.updatePackageRating(K['Royal Jaipur Heritage Tour']._id);
  await Review.updatePackageRating(K['Taj Mahal Sunrise Day Trip']._id);

  // A planned trip with a day-wise itinerary
  const trip = await Trip.create({ user: traveller1._id, title: 'Goa with Friends', destination: D.Goa._id,
    startDate: daysFromNow(20), endDate: daysFromNow(24), travellers: 2, budget: 50000, booking: bookings[0]._id,
    notes: 'Carry sunscreen and light cotton clothes.' });
  await ItineraryItem.insertMany([
    { trip: trip._id, dayNumber: 1, order: 0, time: '11:00', title: 'Check in at resort', location: 'Calangute' },
    { trip: trip._id, dayNumber: 1, order: 1, time: '17:30', title: 'Sunset at Baga Beach', location: 'Baga', notes: 'Try the beach shacks' },
    { trip: trip._id, dayNumber: 2, order: 0, time: '09:00', title: 'Old Goa churches tour', location: 'Old Goa' },
    { trip: trip._id, dayNumber: 2, order: 1, time: '18:00', title: 'Mandovi river cruise', location: 'Panaji' },
    { trip: trip._id, dayNumber: 3, order: 0, time: '08:00', title: 'Dudhsagar Falls day trip', location: 'Mollem' },
    { trip: trip._id, dayNumber: 4, order: 0, time: '10:00', title: 'Palolem beach & kayaking', location: 'South Goa' },
    { trip: trip._id, dayNumber: 5, order: 0, time: '12:00', title: 'Check out & fly home', location: 'Dabolim Airport' },
  ]);
  traveller1.savedDestinations = [D.Bali._id, D['Swiss Alps']._id, D.Ladakh._id];
  await traveller1.save();

  await Notification.create([
    { user: traveller1._id, message: `Your booking ${bookings[0].bookingRef} has been confirmed! 🎉`, link: `/bookings/${bookings[0]._id}` },
    { user: traveller1._id, message: `Trip ${bookings[2].bookingRef} marked completed – share a review!`, link: `/bookings/${bookings[2]._id}` },
    { user: provider1._id, message: `New booking request ${bookings[3].bookingRef} for "Leh–Ladakh Bike Expedition"`, link: `/bookings/${bookings[3]._id}` },
  ]);

  console.log('✅ Seed complete');
  console.log('  Admin:     admin@wanderly.com / Admin@123');
  console.log('  Provider:  provider@wanderly.com / Provider@123');
  console.log('  Traveller: traveller@wanderly.com / Traveller@123');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
