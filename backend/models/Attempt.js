const mongoose = require('mongoose');
const Answer = new mongoose.Schema({
  question:{type:mongoose.Schema.Types.ObjectId, ref:'Question'},
  answer: mongoose.Schema.Types.Mixed,
  correct:Boolean,
  pointsAwarded:Number
});
const AttemptSchema = new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId, ref:'User'},
  startedAt:{type:Date,default:Date.now},
  submittedAt:Date,
  answers:[Answer],
  totalScore:{type:Number,default:0},
  classification:{type:String},
  sectionBreakdown:[{
    section:{type:String},
    earned:{type:Number,default:0},
    possible:{type:Number,default:0},
    percent:{type:Number,default:0}
  }]
});
module.exports = mongoose.model('Attempt', AttemptSchema);
