const jwt = require('jsonwebtoken');
const User = require('../models/User');
const secret = process.env.JWT_SECRET || 'devsecret';
async function auth(req,res,next){
  const h = req.headers.authorization;
  if(!h) return res.status(401).json({msg:'No token'});
  const token = h.split(' ')[1];
  try{
    const decoded = jwt.verify(token, secret);
    const user = await User.findOne({ username: decoded.sub });
    if(!user) return res.status(401).json({msg:'User not found'});
    req.user = user;
    next();
  }catch(e){
    return res.status(401).json({msg:'Invalid token'});
  }
}
function adminOnly(req,res,next){
  if(!req.user || !req.user.isAdmin) return res.status(403).json({msg:'Admin only'});
  next();
}
function recruiterOrAdmin(req,res,next){
  if(!req.user || (req.user.accountType !== 'recruiter' && !req.user.isAdmin)){
    return res.status(403).json({msg:'Recruiter or admin only'});
  }
  next();
}
module.exports = { auth, adminOnly, recruiterOrAdmin };
