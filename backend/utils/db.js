const mongoose = require('mongoose');
module.exports = async (uri) => {
  try {
    await mongoose.connect(uri, { });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('DB connect error', err);
    process.exit(1);
  }
};