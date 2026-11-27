const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendMail } = require('../utils/mailer');
const secret = process.env.JWT_SECRET || 'devsecret';
const expire = process.env.TOKEN_EXPIRE || '7d';

router.post('/signup', async (req,res)=>{
  const { username, password, email, fullName, accountType, company } = req.body;
  if(!username||!password) return res.status(400).json({msg:'Missing username or password'});
  if(accountType === 'recruiter' && !company) return res.status(400).json({msg:'Company is required for recruiter accounts'});
  let u = await User.findOne({ username });
  if(u) return res.status(400).json({msg:'User exists'});
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  u = new User({
    username,
    fullName: fullName || username,
    password: hash,
    email,
    company: accountType === 'recruiter' ? company : '',
    accountType: accountType === 'recruiter' ? 'recruiter' : 'student'
  });
  await u.save();
  res.json({ msg:'created' });
});

router.post('/login', async (req,res)=>{
  const { username, password } = req.body;
  const u = await User.findOne({ username });
  if(!u) return res.status(400).json({msg:'Invalid'});
  const ok = await bcrypt.compare(password, u.password);
  if(!ok) return res.status(400).json({msg:'Invalid'});
  const token = jwt.sign({ sub: u.username }, secret, { expiresIn: expire });
  res.json({
    token,
    user: {
      username: u.username,
      fullName: u.fullName,
      email: u.email,
      company: u.company,
      accountType: u.accountType,
      classification: u.classification,
      score: u.score,
      isAdmin: u.isAdmin,
      interests: u.interests || []
    }
  });
});

router.post('/forgot-password', async (req,res)=>{
  const email = String(req.body.email || '').trim().toLowerCase();
  if(!email) return res.status(400).json({ msg: 'Email is required.' });

  const user = await User.findOne({ email });
  if(!user) {
    return res.json({ msg: 'If that email is registered, a reset link has been sent.' });
  }

  const resetToken = jwt.sign({ sub: user._id, email: user.email }, secret, { expiresIn: '15m' });
  user.resetToken = resetToken;
  user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
  await user.save();

  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5000';
  const resetLink = `${baseUrl.replace(/\/$/, '')}/reset-password.html?token=${resetToken}`;

  try {
    await sendMail({
      to: user.email,
      subject: 'Reset your SkillIntel password',
      text: `Hi ${user.username},\n\nUse this link to reset your password: ${resetLink}\n\nThis link expires in 15 minutes.\n\nSkillIntel`,
    });
  } catch (err) {
    console.error('Forgot password email failed', err);
  }

  res.json({ msg: 'If that email is registered, a reset link has been sent.' });
});

router.post('/reset-password', async (req,res)=>{
  const { token, password } = req.body;
  if(!token || !password) return res.status(400).json({ msg: 'Missing reset data.' });

  try {
    const decoded = jwt.verify(token, secret);
    const user = await User.findOne({
      _id: decoded.sub,
      resetToken: token,
      resetTokenExpires: { $gt: Date.now() },
    });

    if(!user) return res.status(400).json({ msg: 'Reset link is invalid or has expired.' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    res.json({ msg: 'Password reset successfully. You can sign in with your new password.' });
  } catch (err) {
    res.status(400).json({ msg: 'Reset link is invalid or has expired.' });
  }
});

module.exports = router;
