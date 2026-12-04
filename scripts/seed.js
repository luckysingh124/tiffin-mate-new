// Resets the database to demo data. Every password below is demo-only and printed at the end.
// Usage: npm run db (in another terminal), then npm run seed
import mongoose from 'mongoose';
import { auth } from '../src/lib/auth';
import { connectDB, mongoClient } from '../src/lib/db';
import { SEED_COVERS } from '../src/lib/images';
import { splitCommission, toPaise } from '../src/lib/money';
import { todayISO } from '../src/lib/subscription';
import { AREA_COORDS, newTrackToken } from '../src/lib/tracking';
import { DAYS, Delivery, Kitchen, Payment, Plan, Review, Subscription } from '../src/models';
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (s, n) => iso(new Date(Date.parse(`${s}T00:00:00Z`) + n * 864e5));
const today = todayISO(); // India date, same as the app (UTC would be yesterday after IST midnight)
const PASSWORD = 'password123';
// A point `km` away from `p` at `deg` degrees (0 = north), for hostel pins around each kitchen.
const offset = (p, km, deg) => {
  const r = (deg * Math.PI) / 180;
  return {
    lat: +(p.lat + (km / 111) * Math.cos(r)).toFixed(5),
    lng: +(p.lng + (km / (111 * Math.cos((p.lat * Math.PI) / 180))) * Math.sin(r)).toFixed(5),
  };
};
const minutesAgo = (m) => new Date(Date.now() - m * 60_000);
// Gateway-style ids (order_/pay_ + 14 chars) so receipts and admin screens never show 'seed' strings.
const gid = (prefix) =>
  `${prefix}_${Array.from({ length: 14 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'[Math.floor(Math.random() * 56)]).join('')}`;
async function createUser(name, email, accountType, extra = {}) {
  const { user } = await auth.api.signUpEmail({ body: { name, email, password: PASSWORD, accountType, ...extra } });
  return user;
}
const kitchens = [
  {
    name: "Amma's Kitchen",
    area: 'Kamla Nagar',
    diet: 'veg',
    cuisines: ['South Indian', 'Home-style'],
    tagline: 'Idli on Mondays, sambar every day',
    lunch: [
      'Lemon rice, sambar',
      'Curd rice, poriyal',
      'Bisi bele bath',
      'Rasam rice, beans thoran',
      'Puliyogare, papad',
      'Veg pulao, raita',
      'Masala dosa',
    ],
    dinner: [
      'Chapati, mixed veg',
      'Dosa, chutney',
      'Chapati, kurma',
      'Idli, sambar',
      'Pongal, gotsu',
      'Chapati, aloo fry',
      'Uttapam, chutney',
    ],
  },
  {
    name: 'Punjabi Rasoi',
    area: 'Mukherjee Nagar',
    diet: 'both',
    cuisines: ['North Indian', 'Punjabi'],
    tagline: 'Ghee-tadka dal and tandoori roti',
    lunch: [
      'Rajma chawal / Chicken curry, rice',
      'Kadhi chawal',
      'Chole, jeera rice',
      'Dal makhani, rice / Egg curry, rice',
      'Aloo gobhi, roti',
      'Paneer butter masala, roti / Butter chicken, roti',
      'Chole bhature',
    ],
    dinner: [
      'Dal, roti, sabzi',
      'Paneer bhurji, roti / Keema, roti',
      'Mix veg, roti',
      'Aloo matar, roti',
      'Dal tadka, roti',
      'Shahi paneer, naan',
      'Veg biryani / Chicken biryani',
    ],
  },
  {
    name: 'Ghar Ka Swaad',
    area: 'Laxmi Nagar',
    diet: 'veg',
    cuisines: ['North Indian', 'Jain options'],
    tagline: 'Jain-friendly thalis on request',
    lunch: [
      'Dal, rice, bhindi',
      'Rajma, rice',
      'Kadhi pakora, rice',
      'Chana dal, rice, lauki',
      'Aloo tamatar, roti',
      'Veg pulao, raita',
      'Puri, aloo sabzi',
    ],
    dinner: [
      'Roti, paneer matar',
      'Roti, mix veg',
      'Khichdi, kadhi',
      'Roti, malai kofta',
      'Roti, dal fry',
      'Roti, baingan bharta',
      'Pav bhaji',
    ],
  },
  {
    name: 'Kolkata Kitchen',
    area: 'Kalkaji',
    diet: 'both',
    cuisines: ['Bengali', 'Fish'],
    tagline: 'Maacher jhol, the way it is made at home',
    lunch: [
      'Rice, dal, aloo posto',
      'Rice, fish curry / Rice, dhokar dalna',
      'Rice, dal, begun bhaja',
      'Rice, egg curry / Rice, chhanar dalna',
      'Rice, dal, shukto',
      'Khichuri, labra',
      'Rice, chicken kosha / Rice, paneer kosha',
    ],
    dinner: [
      'Roti, ghugni',
      'Roti, aloo dum',
      'Luchi, cholar dal',
      'Roti, mixed veg',
      'Roti, fish kalia / Roti, paneer',
      'Roti, dal',
      'Mughlai paratha',
    ],
  },
  {
    name: 'FitBox Meals',
    area: 'Hauz Khas',
    diet: 'nonveg',
    cuisines: ['High protein', 'Continental'],
    tagline: '35 g protein a meal, counted',
    lunch: [
      'Grilled chicken, brown rice',
      'Egg bhurji wrap',
      'Chicken tikka bowl',
      'Fish, quinoa salad',
      'Chicken keema, roti',
      'Egg curry, rice',
      'Chicken biryani (lean)',
    ],
    dinner: [
      'Chicken soup, toast',
      'Paneer steak, veggies',
      'Egg omelette, salad',
      'Chicken stir fry',
      'Soya chunks curry, roti',
      'Grilled fish, mash',
      'Chicken wrap',
    ],
  },
  {
    name: 'Mumbai Dabba Co.',
    area: 'Saket',
    diet: 'veg',
    cuisines: ['Maharashtrian', 'Gujarati'],
    tagline: 'Varan bhaat and thepla, packed fresh',
    lunch: ['Varan bhaat, bhaji', 'Dal khichdi, kadhi', 'Usal, poli', 'Thepla, aloo', 'Pav bhaji', 'Sabudana khichdi', 'Puran poli'],
    dinner: [
      'Poli, batata bhaji',
      'Bhakri, pitla',
      'Poli, matki usal',
      'Dhokla, kadhi',
      'Poli, sev tamatar',
      'Misal pav',
      'Poli, shrikhand',
    ],
  },
  // Waiting for admin approval, so it shows up in the moderation queue but not in browse.
  {
    name: 'Hyderabadi Handi',
    area: 'Mukherjee Nagar',
    diet: 'nonveg',
    cuisines: ['Hyderabadi', 'Biryani'],
    tagline: 'Dum biryani twice a week',
    status: 'pending',
    lunch: ['Chicken biryani', 'Dal, rice', 'Mutton curry, rice', 'Egg biryani', 'Chicken 65, rice', 'Khichdi, khatta', 'Mutton biryani'],
    dinner: [
      'Roti, chicken curry',
      'Roti, dal',
      'Roti, egg curry',
      'Roti, keema',
      'Roti, mirchi ka salan',
      'Haleem',
      'Roti, chicken korma',
    ],
  },
];
const planSets = [
  [
    { name: 'Lunch only', meals: ['lunch'], price: 1999 },
    { name: 'Lunch + dinner', meals: ['lunch', 'dinner'], price: 3599 },
  ],
  [
    { name: 'Dinner only', meals: ['dinner'], price: 2199 },
    { name: 'Full day veg', meals: ['lunch', 'dinner'], price: 3799 },
    { name: 'Full day non-veg', meals: ['lunch', 'dinner'], price: 4499, diet: 'nonveg' },
  ],
  [
    { name: 'Lunch only', meals: ['lunch'], price: 1899 },
    { name: 'Both meals', meals: ['lunch', 'dinner'], price: 3399 },
  ],
  [
    { name: 'Lunch thali', meals: ['lunch'], price: 2299, diet: 'nonveg' },
    { name: 'Both meals', meals: ['lunch', 'dinner'], price: 3999, diet: 'nonveg' },
  ],
  [
    { name: 'Lean lunch', meals: ['lunch'], price: 2999, diet: 'nonveg' },
    { name: 'Bulk (2 meals)', meals: ['lunch', 'dinner'], price: 5499, diet: 'nonveg' },
  ],
  [
    { name: 'Lunch only', meals: ['lunch'], price: 2099 },
    { name: 'Lunch + dinner', meals: ['lunch', 'dinner'], price: 3699 },
  ],
  [{ name: 'Biryani lunch', meals: ['lunch'], price: 2799, diet: 'nonveg' }],
];
const students = [
  ['Aarav Mehta', 'aarav@student.test'],
  ['Diya Sharma', 'diya@student.test'],
  ['Kabir Rao', 'kabir@student.test'],
  ['Meera Iyer', 'meera@student.test'],
  ['Rohan Das', 'rohan@student.test'],
  ['Sana Khan', 'sana@student.test'],
  ['Ishaan Gupta', 'ishaan@student.test'],
  ['Tara Bose', 'tara@student.test'],
];
const comments = [
  'Tastes like home. Dal is perfect.',
  'Always on time, packaging is neat.',
  'Good quantity for the price.',
  'Could use less oil, otherwise great.',
  'Best tiffin near campus honestly.',
  'Menu variety is really good.',
];
await connectDB();
await mongoClient.connect();
await mongoose.connection.dropDatabase();
console.log('Dropped the database, seeding…');
const adminUser = await createUser('Platform Admin', 'admin@tiffinmate.test', 'student');
await mongoClient
  .db()
  .collection('user')
  .updateOne({ email: 'admin@tiffinmate.test' }, { $set: { role: 'admin', accountType: 'admin' } });
const studentUsers = [];
for (const [name, email] of students)
  studentUsers.push(await createUser(name, email, 'student', { college: 'Sample Institute of Technology', phone: '9800000000' }));
const createdKitchens = [];
for (const [i, k] of kitchens.entries()) {
  const vendor = await createUser(`${k.name} Owner`, `vendor${i + 1}@kitchen.test`, 'vendor', { phone: `98100000${i}${i}` });
  const slug = k.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const kitchen = await Kitchen.create({
    vendorId: vendor.id,
    name: k.name,
    slug,
    tagline: k.tagline,
    description: `${k.name} is a home kitchen in ${k.area} cooking fresh ${k.cuisines[0]} food every day for students nearby.`,
    cuisines: [...k.cuisines],
    diet: k.diet,
    area: k.area,
    address: `${10 + i}, Block ${String.fromCharCode(65 + i)}, ${k.area}, New Delhi`,
    phone: `98100000${i}${i}`,
    upiId: `kitchen${i + 1}@upi`,
    coverImage: SEED_COVERS[slug], // one distinct photo per kitchen
    location: offset(AREA_COORDS[k.area], 0.3 * (i % 2), 60 * i), // two kitchens share Mukherjee Nagar, so nudge one
    weeklyMenu: DAYS.map((day, d) => ({ day, lunch: k.lunch[d], dinner: k.dinner[d] })),
    status: 'status' in k ? k.status : 'approved',
  });
  const plans = await Plan.create(
    planSets[i].map((p) => ({
      kitchenId: kitchen._id,
      name: p.name,
      meals: [...p.meals],
      diet: 'diet' in p ? p.diet : 'veg',
      pricePerMonth: toPaise(p.price),
      description: `${p.meals.length === 2 ? 'Lunch and dinner' : p.meals[0] === 'lunch' ? 'Lunch' : 'Dinner'} delivered daily for 30 days.`,
    })),
  );
  createdKitchens.push({ kitchen, plans });
}
let riderLink = '';
// Each student subscribes to one approved kitchen, paid through the mock gateway, and most leave a review.
const approved = createdKitchens.filter((c) => c.kitchen.status === 'approved');
for (const [i, student] of studentUsers.entries()) {
  const { kitchen, plans } = approved[i % approved.length];
  const plan = plans[i % plans.length];
  const startDate = addDays(today, -((i * 4) % 20));
  const status = i === 6 ? 'paused' : i === 7 ? 'pending_payment' : 'active';
  const sub = await Subscription.create({
    studentId: student.id,
    kitchenId: kitchen._id,
    planId: plan._id,
    plan: { name: plan.name, meals: plan.meals, diet: plan.diet, pricePerMonth: plan.pricePerMonth },
    status,
    startDate,
    endDate: addDays(startDate, 29), // 30 inclusive days, see cycleEnd()
    pausedAt: status === 'paused' ? addDays(today, -2) : undefined,
    skips: i % 3 === 0 ? [addDays(today, 2)] : [],
    address: `Room ${100 + i}, Boys Hostel ${1 + (i % 3)}`,
    dropLocation: { ...offset(kitchen.location, 1.5 + (i % 4) * 0.5, 40 + i * 47), label: `Boys Hostel ${1 + (i % 3)}, Room ${100 + i}` },
    phone: '9800000000',
  });
  const { commission, vendorPayout } = splitCommission(plan.pricePerMonth);
  await Payment.create({
    subscriptionId: sub._id,
    studentId: student.id,
    kitchenId: kitchen._id,
    amount: plan.pricePerMonth,
    commission,
    vendorPayout,
    provider: 'mock',
    providerOrderId: gid('order'),
    ...(status === 'pending_payment'
      ? { status: 'created' }
      : { status: 'paid', providerPaymentId: gid('pay'), method: 'upi', paidAt: new Date(`${startDate}T09:00:00Z`) }),
  });
  if (status === 'active') {
    for (const meal of plan.meals) {
      // Aarav (the test student) has today's lunch on the way, with a simulated rider the map can follow.
      const live = i === 0 && meal === 'lunch';
      const done = !live && meal === 'lunch';
      const d = await Delivery.create({
        subscriptionId: sub._id,
        kitchenId: kitchen._id,
        studentId: student.id,
        date: today,
        meal,
        status: live ? 'out_for_delivery' : done ? 'delivered' : 'preparing',
        ...(live && {
          rider: { name: 'Ravi (demo rider)', phone: '9800000001' },
          outAt: minutesAgo(9),
          simulated: true,
          trackToken: newTrackToken(),
        }),
        ...(done && { outAt: minutesAgo(140), deliveredAt: minutesAgo(115) }),
      });
      if (live) riderLink = `/rider/${d.trackToken}`;
    }
  }
  if (i < 6) {
    await Review.create({
      kitchenId: kitchen._id,
      studentId: student.id,
      studentName: student.name,
      rating: [5, 4, 5, 3, 5, 4][i],
      comment: comments[i],
    });
  }
}
// Two more students at Amma's Kitchen so the vendor sees every delivery state today: one still being prepared, one delivered.
{
  const { kitchen, plans } = approved[0];
  const plan = plans[0];
  for (const [j, [name, email, status]] of [
    ['Nikhil Rao', 'nikhil@student.test', 'preparing'],
    ['Anika Sen', 'anika@student.test', 'delivered'],
  ].entries()) {
    const student = await createUser(name, email, 'student', { college: 'Sample Institute of Technology', phone: '9800000000' });
    const room = 200 + j;
    const sub = await Subscription.create({
      studentId: student.id,
      kitchenId: kitchen._id,
      planId: plan._id,
      plan: { name: plan.name, meals: plan.meals, diet: plan.diet, pricePerMonth: plan.pricePerMonth },
      status: 'active',
      startDate: addDays(today, -5),
      endDate: addDays(today, 24),
      skips: [],
      address: `Room ${room}, Girls Hostel 1`,
      dropLocation: { ...offset(kitchen.location, 2 + j * 0.8, 200 + j * 70), label: `Girls Hostel 1, Room ${room}` },
      phone: '9800000000',
    });
    const { commission, vendorPayout } = splitCommission(plan.pricePerMonth);
    await Payment.create({
      subscriptionId: sub._id,
      studentId: student.id,
      kitchenId: kitchen._id,
      amount: plan.pricePerMonth,
      commission,
      vendorPayout,
      provider: 'mock',
      providerOrderId: gid('order'),
      status: 'paid',
      providerPaymentId: gid('pay'),
      method: 'upi',
      paidAt: new Date(`${addDays(today, -5)}T09:00:00Z`),
    });
    await Delivery.create({
      subscriptionId: sub._id,
      kitchenId: kitchen._id,
      studentId: student.id,
      date: today,
      meal: 'lunch',
      status,
      ...(status === 'delivered' && {
        rider: { name: 'Ravi (demo rider)', phone: '9800000001' },
        outAt: minutesAgo(70),
        deliveredAt: minutesAgo(48),
        simulated: true,
      }),
    });
  }
}
// Former subscribers: an expired, paid month each, plus a review. The first four kitchens reach 4 reviews (a real
// rating); the last two keep 1 and show as "New", so both states exist in the demo.
const alumni = [
  'Arjun Nair',
  'Priya Singh',
  'Vivaan Joshi',
  'Ananya Reddy',
  'Kunal Verma',
  'Neha Kapoor',
  'Aditya Menon',
  'Riya Chatterjee',
  'Siddharth Jain',
  'Pooja Pillai',
  'Harsh Agarwal',
  'Ishita Ghosh',
];
const alumniComments = [
  'Rotis are soft even at dinner.',
  'Never missed a delivery in a month.',
  'Portions are generous, I never stayed hungry.',
  'Feels like my mother cooked it.',
  'Sunday special is the best part of the week.',
  'Fresh every day, not reheated.',
];
for (const [j, name] of alumni.entries()) {
  const student = await createUser(name, `${name.split(' ')[0].toLowerCase()}@student.test`, 'student', {
    college: 'Sample Institute of Technology',
    phone: '9800000001',
  });
  const { kitchen, plans } = approved[j % 4];
  const plan = plans[j % plans.length];
  const startDate = addDays(today, -60 - j);
  const sub = await Subscription.create({
    studentId: student.id,
    kitchenId: kitchen._id,
    planId: plan._id,
    plan: { name: plan.name, meals: plan.meals, diet: plan.diet, pricePerMonth: plan.pricePerMonth },
    status: 'expired',
    startDate,
    endDate: addDays(startDate, 29),
    skips: [],
    address: `Room ${300 + j}, Girls Hostel 1`,
    phone: '9800000001',
  });
  const { commission, vendorPayout } = splitCommission(plan.pricePerMonth);
  await Payment.create({
    subscriptionId: sub._id,
    studentId: student.id,
    kitchenId: kitchen._id,
    amount: plan.pricePerMonth,
    commission,
    vendorPayout,
    provider: 'mock',
    providerOrderId: gid('order'),
    providerPaymentId: gid('pay'),
    status: 'paid',
    method: 'upi',
    paidAt: new Date(`${startDate}T09:00:00Z`),
  });
  await Review.create({
    kitchenId: kitchen._id,
    studentId: student.id,
    studentName: name,
    rating: [5, 4, 4, 5, 3, 5, 4, 5, 4, 4, 5, 4][j],
    comment: alumniComments[j % alumniComments.length],
  });
}
// Ratings are denormalised onto the kitchen for fast browse sorting.
for (const { kitchen } of createdKitchens) {
  const [agg] = await Review.aggregate([
    { $match: { kitchenId: kitchen._id, hidden: false } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  await Kitchen.updateOne({ _id: kitchen._id }, { ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0, ratingCount: agg?.n ?? 0 });
}
console.log(`
Seeded ${createdKitchens.length} kitchens (1 pending approval), ${studentUsers.length} students, subscriptions, payments and reviews.
All demo passwords: ${PASSWORD}
  admin    ${adminUser.email}
  vendor   vendor1@kitchen.test … vendor${kitchens.length}@kitchen.test
  student  aarav@student.test, diya@student.test, …

Live tracking: aarav's lunch is out for delivery from Amma's Kitchen.
  rider page  ${process.env.BETTER_AUTH_URL ?? 'http://localhost:5180'}${riderLink}
`);
await mongoose.disconnect();
await mongoClient.close();
