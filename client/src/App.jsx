import { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

function App() {
  const [step, setStep] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', otp: '' });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedEmail = localStorage.getItem('email');
    if (token && savedEmail) {
      setEmail(savedEmail);
      setStep('welcome');
    }
  }, []);

  const isValidEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleSendOtp = async () => {
    try {
      await axios.post('http://127.0.0.1:4000/send-otp', { email });
      setStep('otp');
    } catch (err) {
      alert('Error sending email. Please try again.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    let newErrors = { email: '', password: '' };
    let isValid = true;

    if (!email) {
      newErrors.email = '* Required Field';
      isValid = false;
    } else if (!isValidEmail(email)) {
      newErrors.email = '* Invalid Email';
      isValid = false;
    }

    if (!password) {
      newErrors.password = '* Required Field';
      isValid = false;
    } else if (password.length < 8) {
      newErrors.password = '* Password must be 8+ characters';
      isValid = false;
    }

    setErrors(newErrors);

    if (isValid) {
      try {
        const res = await axios.post('http://127.0.0.1:4000/login', {
          email,
          password
        });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('email', email);
        setStep('welcome');
      } catch (err) {
        if (err.response && err.response.status === 404) {
           const shouldSignUp = window.confirm("We don't have you in our systems, would you like to sign up?");
           if (shouldSignUp) {
             handleSendOtp();
           }
        } else if (err.response && err.response.status === 400) {
           setErrors(prev => ({ ...prev, email: '* Invalid email or password' }));
        } else {
           alert("Something went wrong. Is the server running?");
        }
      }
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!otp) {
      setErrors(prev => ({ ...prev, otp: '* Required Code' }));
      return;
    }

    try {
      const res = await axios.post('http://127.0.0.1:4000/signup', {
        email,
        password,
        otp
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('email', email);
      setStep('welcome');
    } catch (err) {
      setErrors(prev => ({ ...prev, otp: '* Invalid or expired code' }));
    }
  };

  return (
    <div className="container">
      <div className="logo-placeholder">i</div> 

      {step === 'login' && (
        <div className="login-card">
          <h2>Login</h2>
          <form onSubmit={handleLogin} noValidate>
            <div className="input-group">
              <label>Email</label>
              <input 
                type="email" 
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={errors.email ? 'input-error' : ''}
              />
              {errors.email && <span className="error-msg">{errors.email}</span>}
            </div>
            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={errors.password ? 'input-error' : ''}
              />
              {errors.password && <span className="error-msg">{errors.password}</span>}
            </div>
            <button type="submit" className="login-btn">Login</button>
          </form>
        </div>
      )}

      {step === 'otp' && (
        <div className="otp-card">
          <h2>Enter Verification Code</h2>
          <p>We sent a code to {email}</p>
          <form onSubmit={handleSignup}>
            <div className="input-group">
              <label>OTP Code</label>
              <input 
                type="text" 
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className={errors.otp ? 'input-error' : ''}
              />
              {errors.otp && <span className="error-msg">{errors.otp}</span>}
            </div>
            <button type="submit" className="login-btn">Verify & Sign Up</button>
          </form>
          <button className="link-btn" onClick={() => setStep('login')}>Back to Login</button>
        </div>
      )}

      {step === 'welcome' && (
        <div className="welcome-card">
          <h2>Welcome {email}</h2>
          <button 
            className="login-btn"
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('email');
              setStep('login');
              setPassword('');
              setOtp('');
            }}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default App;