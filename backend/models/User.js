const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
  username:{type:String,required:true,unique:true},
  fullName:{type:String,trim:true,default:''},
  password:{type:String,required:true},
  email:{type:String,trim:true,lowercase:true},
  company:{type:String,trim:true,default:''},
  accountType:{type:String,enum:['student','recruiter','admin'],default:'student'},
  skills:{type:[String],default:[]},
  resume:{type:String,default:''},
  isAdmin:{type:Boolean,default:false},
  classification:{type:String,enum:['Beginner','Intermediate','Advanced','Unclassified'],default:'Unclassified'},
  score:{type:Number,default:0},
  badges:{type:[String],default:[]},
  interests:{type:[String],default:[]},
  resetToken:{type:String},
  resetTokenExpires:{type:Number}
},{ timestamps:true });
module.exports = mongoose.model('User', UserSchema);
