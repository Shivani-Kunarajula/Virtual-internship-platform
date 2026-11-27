require('dotenv').config();
const connectDB = require('./utils/db');
const User = require('./models/User');

async function run(){
  await connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/skillquest');
  const username = process.argv[2] || 'demo_user2';
  const classification = process.argv[3] || 'Intermediate';
  const score = Number(process.argv[4] || 65);
  const u = await User.findOne({ username });
  if(!u){
    console.error('User not found', username);
    process.exit(1);
  }
  u.classification = classification;
  u.score = score;
  await u.save();
  console.log('Updated user', u.username, 'classification=', u.classification, 'score=', u.score);
  process.exit(0);
}

run();
