require('dotenv').config();
const Job = require('../models/Job');
const User = require('../models/User');
const sampleJobs = require('./jobsData');
const { connectDB, disconnectDB } = require('../config/db');

async function seedInitialData({ force = false } = {}) {
  if (force) {
    await Job.deleteMany({});
  }

  const jobCount = await Job.countDocuments();
  let insertedJobs = 0;

  if (jobCount === 0) {
    await Job.insertMany(sampleJobs);
    insertedJobs = sampleJobs.length;
    console.log(`Seeded ${insertedJobs} government job postings.`);
  }

  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    await User.create({
      name: 'Portal Administrator',
      email: 'admin@sarkarijobscope.in',
      password: 'Admin@123',
      role: 'admin',
    });
    console.log('Seeded default admin account (admin@sarkarijobscope.in / Admin@123).');
  }

  return { insertedJobs };
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedInitialData({ force: process.argv.includes('--force') });
      await disconnectDB();
      process.exit(0);
    } catch (error) {
      console.error('Seed failed:', error);
      process.exit(1);
    }
  })();
}

module.exports = { seedInitialData };
