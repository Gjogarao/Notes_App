const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');

// MySQL pool using environment variables
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Krish@222',
  database: process.env.DB_NAME || 'notes_app',
});

// Setup nodemailer transporter (replace with real credentials)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'jogaraogudiya222@gmail.com',
    pass: process.env.EMAIL_PASS || 'qjaq kxmp shge xzwo',
  },
});

// In-memory OTP store (for demo only)
const otpStore = new Map();

// Send OTP to email
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(email, otp);

  try {
    await transporter.sendMail({
      from: `"Notes App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your OTP Code',
      text: `Your OTP code is ${otp}. It is valid for 10 minutes.`,
    });

    res.json({ message: 'OTP sent' });
    setTimeout(() => otpStore.delete(email), 10 * 60 * 1000); // expire in 10 min
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Signup with OTP verification
router.post('/signup', async (req, res) => {
  const { name, dob, email, otp, password } = req.body;
  if (!name || !dob || !email || !otp || !password)
    return res.status(400).json({ error: 'All fields are required' });

  const storedOtp = otpStore.get(email);
  if (otp !== storedOtp) return res.status(400).json({ error: 'Invalid OTP' });

  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length > 0) return res.status(400).json({ error: 'Email already registered' });

    // TODO: Hash the password before storing (use bcrypt in production)
    await pool.query('INSERT INTO users (name, dob, email, password) VALUES (?, ?, ?, ?)', [
      name,
      dob,
      email,
      password,
    ]);
    otpStore.delete(email);

    res.json({ message: 'User created successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Login route (simple, without JWT token example)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(400).json({ error: 'User not found' });

    const user = rows[0];
    // TODO: Compare hashed passwords in production
    if (user.password !== password) return res.status(400).json({ error: 'Incorrect password' });

    // For production: generate and return JWT token here instead of plain message
    res.json({ message: 'Login successful', userId: user.id });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
