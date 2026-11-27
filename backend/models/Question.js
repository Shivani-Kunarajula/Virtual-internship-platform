const mongoose = require('mongoose');
const Option = new mongoose.Schema({ text:String, correct:{type:Boolean,default:false} });
const QuestionSchema = new mongoose.Schema({
  text:{type:String,required:true},
  // Only MCQ questions are supported now
  type:{type:String,enum:['mcq'],default:'mcq'},
  // Three MCQ-only sections: two technical + one non-technical/aptitude
  section:{type:String,enum:['technical_core','technical_applied','aptitude_mcq'],default:'technical_core'},
  options:[Option],
  // Each question is 1 mark; overall exam is 30 marks.
  points:{type:Number,default:1}
});
module.exports = mongoose.model('Question', QuestionSchema);
