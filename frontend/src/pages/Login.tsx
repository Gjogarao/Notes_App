import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styles from './Login.module.css';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '', otp: '' });
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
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
      setError('Please get and enter the OTP before logging in.');
      return;
    }
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', form);
      if (keepLoggedIn) {
        localStorage.setItem('userId', response.data.userId);
      } else {
        sessionStorage.setItem('userId', response.data.userId);
      }
      alert('Login successful!');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <form className={styles.container} onSubmit={handleSubmit}>
      <h2>Sign In</h2>

      <div style={{ display: 'flex', margin: '10px 0' }}>
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className={styles.input}
          style={{ flex: 1, marginRight: 8 }}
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
        style={{ margin: '10px 0', width: '100%' }}
      />

      <label style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
        <input
          type="checkbox"
          checked={keepLoggedIn}
          onChange={e => setKeepLoggedIn(e.target.checked)}
          style={{ marginRight: 8 }}
        />
        Keep me logged in
      </label>

      <button type="submit" className={styles.button} style={{ marginTop: 12 }}>
        Log In
      </button>

      <div style={{ marginTop: 20, textAlign: 'center' }}>
        Don't have an account?{' '}
        <span
          style={{ color: '#1976d2', cursor: 'pointer', textDecoration: 'underline' }}
          onClick={() => navigate('/signup')}
        >
          Sign up
        </span>
      </div>

      {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
    </form>
  );
};

export default Login;
