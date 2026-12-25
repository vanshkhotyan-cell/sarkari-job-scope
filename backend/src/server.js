require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { seedInitialData } = require('./seed/seedDatabase');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    if (process.env.AUTO_SEED !== 'false') {
      await seedInitialData();
    }

    app.listen(PORT, () => {
      console.log(`Sarkari Job Scope backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
