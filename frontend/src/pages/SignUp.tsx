import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styles from './Signup.module.css';

const Signup = () => {
  const [form, setForm] = useState({
    name: '',
    dob: '',
    email: '',
    password: '',
    otp: '',
  });
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const sendOtp = async () => {
    if (!form.email) {
      setError('Please enter your email to get OTP');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/auth/send-otp', { email: form.email });
      setOtpSent(true);
      setError('');
      alert('OTP sent to your email!');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      setError('Please get and enter the OTP before signing up.');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/auth/signup', form);
      alert('Signup successful! Please login.');
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Signup failed');
    }
  };

  return (
    <form className={styles.container} onSubmit={handleSubmit} noValidate>
      <h2>Sign Up</h2>

      <input
        name="name"
        type="text"
        placeholder="Full Name"
        value={form.name}
        onChange={handleChange}
        required
        className={styles.input}
        autoComplete="name"
      />

      <input
        name="dob"
        type="date"
        placeholder="Date of Birth"
        value={form.dob}
        onChange={handleChange}
        required
        className={styles.input}
        max={new Date().toISOString().split('T')[0]} // prevent selecting future DOB
        autoComplete="bday"
      />

      <div className={styles.emailOtpContainer}>
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className={styles.input}
          style={{ flex: 1, marginRight: '8px' }}
          autoComplete="email"
        />
        <button type="button" className={styles.button} onClick={sendOtp}>
          Get OTP
        </button>
      </div>

      {otpSent && (
        <input
          name="otp"
          placeholder="Enter OTP"
          value={form.otp}
          onChange={handleChange}
          required
          className={styles.input}
          style={{ margin: '10px 0', width: '100%' }}
          autoComplete="one-time-code"
        />
      )}

      <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
        required
        className={styles.input}
        style={{ margin: '10px 0' }}
        autoComplete="new-password"
        minLength={6}
      />

      <button type="submit" className={styles.button} disabled={!otpSent || !form.otp}>
        Sign Up
      </button>

      <div style={{ marginTop: 20, textAlign: 'center' }}>
        Already have an account?{' '}
        <span
          style={{ color: '#1976d2', cursor: 'pointer', textDecoration: 'underline' }}
          onClick={() => navigate('/login')}
          role="button"
          tabIndex={0}
          onKeyPress={e => e.key === 'Enter' && navigate('/login')}
        >
          Sign in
        </span>
      </div>

      {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
    </form>
  );
};

export default Signup;
