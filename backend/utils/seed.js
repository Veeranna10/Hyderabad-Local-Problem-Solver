// Populates the database with a demo admin, a demo citizen, and a handful
// of sample complaints around Hyderabad so the app is browsable immediately.
// Run with: npm run seed
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

const sampleComplaints = [
  {
    title: 'Deep pothole near Ameerpet metro pillar',
    description: 'Large pothole causing two-wheelers to swerve into traffic during peak hours.',
    category: 'Road',
    coordinates: [78.4483, 17.4374],
    address: 'Ameerpet, Hyderabad',
    ward: 'Ameerpet'
  },
  {
    title: 'Garbage not collected for a week',
    description: 'Bins overflowing near the community park entrance, attracting stray dogs.',
    category: 'Garbage',
    coordinates: [78.3915, 17.4126],
    address: 'Jubilee Hills Road No. 36, Hyderabad',
    ward: 'Jubilee Hills'
  },
  {
    title: 'Streetlight out on Tank Bund walkway',
    description: 'Three consecutive poles are dark, unsafe for evening walkers and joggers.',
    category: 'Streetlight',
    coordinates: [78.4747, 17.4239],
    address: 'Tank Bund Road, Hyderabad',
    ward: 'Khairatabad'
  },
  {
    title: 'Water pipeline leak flooding the street',
    description: 'Continuous leak from a broken pipeline is flooding the main road every morning.',
    category: 'Water',
    coordinates: [78.3489, 17.4400],
    address: 'Gachibowli Main Road, Hyderabad',
    ward: 'Gachibowli'
  },
  {
    title: 'Open drainage manhole near bus stop',
    description: 'Cover missing for over two weeks, dangerous for pedestrians and children.',
    category: 'Drainage',
    coordinates: [78.4983, 17.3850],
    address: 'Dilsukhnagar, Hyderabad',
    ward: 'Dilsukhnagar'
  },
  {
    title: 'Frequent power fluctuations in the evening',
    description: 'Transformer near the market keeps tripping, damaging home appliances.',
    category: 'Electricity',
    coordinates: [78.4738, 17.3616],
    address: 'Charminar, Hyderabad',
    ward: 'Charminar'
  }
];

async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany({}), Complaint.deleteMany({})]);

  const admin = await User.create({
    name: 'GHMC Admin',
    email: 'admin@hyderabadfixit.gov.in',
    password: 'admin123',
    role: 'admin',
    ward: 'All Wards'
  });

  const citizen = await User.create({
    name: 'Ravi Kumar',
    email: 'ravi@example.com',
    password: 'citizen123',
    role: 'citizen',
    ward: 'Ameerpet'
  });

  for (const item of sampleComplaints) {
    await Complaint.create({
      title: item.title,
      description: item.description,
      category: item.category,
      ward: item.ward,
      location: {
        type: 'Point',
        coordinates: item.coordinates,
        address: item.address
      },
      reportedBy: citizen._id,
      statusHistory: [{ status: 'pending', note: 'Complaint submitted' }]
    });
  }

  console.log('Seed complete.');
  console.log('Admin login   -> admin@hyderabadfixit.gov.in / admin123');
  console.log('Citizen login -> ravi@example.com / citizen123');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
