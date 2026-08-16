import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, signup, user, logout } = useAuth();
  const navigate = useNavigate();
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginShowPassword, setLoginShowPassword] = useState(false);
  
  // Signup form state
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupShowPassword, setSignupShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [batch, setBatch] = useState('');
  const [school, setSchool] = useState('');
  const [address, setAddress] = useState('');
  
  // UI state
  const [mode, setMode] = useState('login'); // 'login', 'signup'
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const visualRef = useRef(null);

  // Visual image follow mouse effect
  useEffect(() => {
    if (window.innerWidth < 850) return;
    
    const handleMouseMove = (e) => {
      if (!visualRef.current) return;
      const r = visualRef.current.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const img = visualRef.current.querySelector('img');
      if (img) {
        img.style.transform = `scale(1.035) translate(${x * -10}px, ${y * -7}px)`;
      }
    };

    const handleMouseLeave = () => {
      if (!visualRef.current) return;
      const img = visualRef.current.querySelector('img');
      if (img) img.style.transform = '';
    };

    const el = visualRef.current;
    if (el) {
      el.addEventListener('pointermove', handleMouseMove);
      el.addEventListener('pointerleave', handleMouseLeave);
    }
    return () => {
      if (el) {
        el.removeEventListener('pointermove', handleMouseMove);
        el.removeEventListener('pointerleave', handleMouseLeave);
      }
    };
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      await login(loginEmail, loginPassword);
      setSuccess('You’re signed in. Welcome back.');
      setTimeout(() => navigate('/'), 1000);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      await signup(fullName, signupEmail, signupPassword, phone, school, address, null, batch);
      setSuccess('Account created successfully — welcome to the journey.');
      setTimeout(() => {
        setSignupEmail('');
        setSignupPassword('');
        setFullName('');
        setPhone('');
        setBatch('');
        setSchool('');
        setAddress('');
        setMode('login');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Error creating account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      // TODO: Implement password reset API call
      setSuccess('Reset instructions sent. Check your inbox.');
      setResetEmail('');
    } catch (err) {
      setError('Error sending reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    // Basic screen when already logged in
    return (
      <div className="page" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <style>{`
          .page { min-height: 100vh; display: flex; flex-direction: column; background: var(--paper); }
          .primary { padding: 15px; border: 0; background: var(--orange); color: white; cursor: pointer; font: 700 13px "DM Sans"; box-shadow: 4px 4px 0 var(--ink); }
        `}</style>
        <div style={{ textAlign: 'center', background: 'white', padding: '40px', boxShadow: 'var(--shadow)' }}>
          <h1 style={{ fontFamily: '"Space Grotesk"', marginBottom: '10px' }}>{user.name || 'Student'}</h1>
          <p style={{ color: 'var(--muted)', marginBottom: '30px' }}>You are already signed in.</p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button className="primary" onClick={() => navigate('/')}>Go Home</button>
            <button className="primary" style={{ background: 'var(--ink)' }} onClick={() => logout()}>Log out</button>
          </div>
        </div>
      </div>
    );
  }

  const isRegister = mode === 'signup';

  return (
    <div className={`app-container ${isRegister ? 'register-mode' : ''}`}>
      <style>{`
        :root {
          --orange: #fa510e;
          --orange-dark: #d93e07;
          --ink: #111316;
          --muted: #6f7376;
          --line: #dfe2e2;
          --paper: #f7f8f7;
          --white: #fff;
          --shadow: 0 24px 70px rgba(20, 24, 25, .17);
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          min-height: 100%;
        }

        .app-container {
          color: var(--ink);
          background:
            linear-gradient(rgba(227, 230, 229, .55) 1px, transparent 1px),
            linear-gradient(90deg, rgba(227, 230, 229, .55) 1px, transparent 1px),
            var(--paper);
          background-size: 24px 24px;
          font-family: "DM Sans", sans-serif;
          overflow-x: hidden;
          min-height: 100vh;
          position: relative;
        }

        .app-container::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(circle at 18% 20%, rgba(250, 81, 14, .09), transparent 28%),
            radial-gradient(circle at 82% 84%, rgba(250, 81, 14, .07), transparent 30%);
        }

        .page {
          min-height: 100vh;
          padding: 34px clamp(18px, 5vw, 76px);
          position: relative;
          display: flex;
          flex-direction: column;
        }

        header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          z-index: 3;
          max-width: 1400px;
          width: 100%;
          margin: 0 auto 25px;
        }

        .brand {
          display: flex;
          gap: 12px;
          align-items: center;
          text-decoration: none;
          color: var(--ink);
        }

        .brand-mark {
          width: 43px;
          height: 43px;
          object-fit: cover;
          box-shadow: 4px 4px 0 var(--ink);
        }

        .brand-name {
          font: 700 17px "Space Grotesk";
          letter-spacing: .08em;
        }

        .brand-name small {
          display: block;
          font: 500 9px "DM Sans";
          letter-spacing: .2em;
          color: var(--muted);
          margin-top: 2px;
        }

        .top-note {
          color: var(--muted);
          font-size: 13px;
        }

        main {
          max-width: 1400px;
          width: 100%;
          margin: auto;
          min-height: 650px;
          display: grid;
          grid-template-columns: minmax(360px, .8fr) minmax(500px, 1.2fr);
          box-shadow: var(--shadow);
          position: relative;
          z-index: 2;
          background: var(--white);
          overflow: hidden;
          border-radius: 4px;
        }

        .auth-side {
          padding: clamp(30px, 5vw, 70px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          background: rgba(255, 255, 255, .94);
        }

        .auth-side::before {
          content: "ACCESS";
          position: absolute;
          top: 22px;
          right: -15px;
          color: #f0f1f0;
          font: 700 clamp(45px, 8vw, 105px) "Space Grotesk";
          transform: rotate(90deg);
          transform-origin: top right;
          pointer-events: none;
        }

        .eyebrow {
          color: var(--orange);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .2em;
          text-transform: uppercase;
          margin-bottom: 15px;
        }

        h1 {
          font: 600 clamp(32px, 4vw, 48px)/1.03 "Space Grotesk";
          letter-spacing: -.055em;
          margin: 0 0 13px;
          max-width: 420px;
        }

        .intro {
          color: var(--muted);
          line-height: 1.55;
          font-size: 14px;
          margin: 0 0 27px;
          max-width: 390px;
        }

        .switcher {
          display: flex;
          border-bottom: 1px solid var(--line);
          margin-bottom: 24px;
          position: relative;
          z-index: 1;
        }

        .switcher button {
          appearance: none;
          border: 0;
          background: none;
          color: #9a9d9d;
          font: 600 14px "DM Sans";
          cursor: pointer;
          padding: 0 24px 13px 0;
          margin-right: 25px;
          position: relative;
        }

        .switcher button.active {
          color: var(--ink);
        }

        .switcher button.active::after {
          content: "";
          height: 3px;
          background: var(--orange);
          position: absolute;
          left: 0;
          right: 22px;
          bottom: -1px;
        }

        form {
          position: relative;
          z-index: 1;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .field {
          margin-bottom: 15px;
        }

        .field.full {
          grid-column: 1 / -1;
        }

        label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .07em;
          text-transform: uppercase;
          margin-bottom: 7px;
        }

        .input-wrap {
          position: relative;
        }

        input,
        select {
          width: 100%;
          height: 46px;
          border: 1px solid var(--line);
          border-radius: 2px;
          outline: none;
          color: var(--ink);
          background: #fcfdfc;
          padding: 0 14px;
          font: 14px "DM Sans";
          transition: border .2s, box-shadow .2s, background .2s;
        }

        input:focus,
        select:focus {
          border-color: var(--orange);
          box-shadow: 0 0 0 3px rgba(250, 81, 14, .12);
          background: white;
        }

        input.invalid,
        select.invalid {
          border-color: #d8382d;
        }

        .password-toggle {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          border: 0;
          background: transparent;
          color: var(--muted);
          cursor: pointer;
          font-size: 12px;
          padding: 7px;
        }

        .under-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: -2px 0 22px;
          font-size: 12px;
        }

        .remember {
          display: flex;
          gap: 7px;
          align-items: center;
          color: var(--muted);
        }

        .remember input {
          width: 14px;
          height: 14px;
          accent-color: var(--orange);
        }

        a {
          color: var(--orange-dark);
          text-decoration: none;
          font-weight: 600;
        }

        a:hover {
          text-decoration: underline;
        }

        .primary {
          width: 100%;
          height: 49px;
          border: 0;
          cursor: pointer;
          color: white;
          background: var(--orange);
          font: 700 13px "DM Sans";
          letter-spacing: .1em;
          text-transform: uppercase;
          transition: transform .2s, background .2s, box-shadow .2s;
          box-shadow: 4px 4px 0 var(--ink);
        }

        .primary:hover {
          background: var(--orange-dark);
          transform: translate(-2px, -2px);
          box-shadow: 7px 7px 0 var(--ink);
        }

        .primary:active {
          transform: translate(2px, 2px);
          box-shadow: 1px 1px 0 var(--ink);
        }

        .form-message {
          min-height: 20px;
          text-align: center;
          margin: 13px 0 0;
          color: var(--orange-dark);
          font-size: 12px;
        }

        .visual {
          min-height: 650px;
          position: relative;
          overflow: hidden;
          background: var(--orange);
          perspective: 1000px;
        }

        .visual img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          position: absolute;
          inset: 0;
          filter: saturate(1.08) contrast(1.03);
          transition: transform 1s cubic-bezier(.2, .8, .2, 1);
        }

        .visual:hover img {
          transform: scale(1.045);
        }

        .visual::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(250, 81, 14, .25), transparent 35%, rgba(0, 0, 0, .08));
          pointer-events: none;
        }

        .visual-copy {
          position: absolute;
          z-index: 1;
          left: 8%;
          right: 8%;
          bottom: 7%;
          color: white;
          text-shadow: 0 3px 18px rgba(0, 0, 0, .3);
        }

        .visual-copy .line {
          height: 3px;
          width: 53px;
          background: white;
          margin-bottom: 13px;
        }

        .visual-copy h2 {
          font: 700 clamp(30px, 5vw, 68px)/.92 "Space Grotesk";
          letter-spacing: -.07em;
          margin: 0;
          max-width: 580px;
        }

        .visual-copy p {
          font-size: 13px;
          letter-spacing: .14em;
          text-transform: uppercase;
          margin: 18px 0 0;
        }

        .stamp {
          position: absolute;
          z-index: 2;
          top: 7%;
          right: 7%;
          border: 1px solid rgba(255, 255, 255, .8);
          padding: 12px 14px;
          color: white;
          font-size: 10px;
          letter-spacing: .16em;
          text-transform: uppercase;
          transform: rotate(7deg);
        }

        .register-only {
          display: none;
        }

        .register-mode .login-only {
          display: none;
        }

        .register-mode .register-only {
          display: block;
        }

        .register-mode .auth-side {
          padding-top: 35px;
          padding-bottom: 35px;
        }

        .register-mode main {
          min-height: 700px;
        }

        .register-mode .visual {
          min-height: 700px;
        }

        .modal-backdrop {
          display: none;
          position: fixed;
          z-index: 10;
          inset: 0;
          background: rgba(17, 19, 22, .55);
          place-items: center;
          padding: 20px;
        }

        .modal-backdrop.open {
          display: grid;
        }

        .modal {
          width: min(420px, 100%);
          background: white;
          padding: 30px;
          box-shadow: var(--shadow);
        }

        .modal h3 {
          font: 600 25px "Space Grotesk";
          margin: 0 0 8px;
        }

        .modal p {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.5;
        }

        .modal .close {
          float: right;
          border: 0;
          background: none;
          font-size: 22px;
          cursor: pointer;
        }

        @media (max-width: 850px) {
          .page {
            padding: 20px 14px;
          }

          .top-note {
            display: none;
          }

          main {
            grid-template-columns: 1fr;
            max-width: 600px;
          }

          .visual {
            order: -1;
            min-height: 270px;
            height: 35vh;
          }

          .visual-copy {
            bottom: 9%;
          }

          .visual-copy h2 {
            font-size: clamp(36px, 10vw, 60px);
          }

          .visual-copy p {
            margin-top: 10px;
          }

          .stamp {
            top: 10%;
          }

          .auth-side {
            padding: 38px clamp(24px, 7vw, 55px);
          }

          .register-mode main,
          .register-mode .visual {
            min-height: 0;
          }
        }

        @media (max-width: 470px) {
          .brand-name {
            font-size: 14px;
          }

          .brand-mark {
            width: 38px;
            height: 38px;
          }

          .visual {
            min-height: 230px;
          }

          .form-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .field.full {
            grid-column: auto;
          }

          .auth-side {
            padding: 32px 22px;
          }

          .auth-side::before {
            display: none;
          }

          h1 {
            font-size: 34px;
          }
        }
      `}</style>
      <div className="page">
        <header>
          <a className="brand" href="#" aria-label="IC Surnameera home">
            <img src="/logo.jpg" alt="" srcSet="" className="brand-mark" />
            <span className="brand-name">ICTSURAWEERA<small>REAL LIFE · REAL EXPERIENCE</small></span>
          </a>
          <div className="top-note">MEMBERSHIP PORTAL / 2024</div>
        </header>

        <main id="main">
          <section className="auth-side">
            <div className="eyebrow" id="eyebrow">{isRegister ? 'Join the experience' : 'Welcome back'}</div>
            <h1 id="title">{isRegister ? 'Make your mark.' : 'Continue your journey.'}</h1>
            <p className="intro" id="intro">
              {isRegister 
                ? 'Create your member profile and become part of a community built around real experiences.'
                : 'Sign in to access your community, stories and personal member space.'}
            </p>

            <div className="switcher" role="tablist">
              <button 
                className={!isRegister ? 'active' : ''} 
                role="tab" 
                aria-selected={!isRegister}
                onClick={() => setMode('login')}
              >
                Sign in
              </button>
              <button 
                className={isRegister ? 'active' : ''} 
                role="tab" 
                aria-selected={isRegister}
                onClick={() => setMode('signup')}
              >
                Create account
              </button>
            </div>

            <form id="authForm" noValidate onSubmit={isRegister ? handleSignupSubmit : handleLoginSubmit}>
              <div className="form-grid">
                {isRegister && (
                  <div className="field register-only full" style={{ display: 'block' }}>
                    <label htmlFor="fullName">Full name</label>
                    <input 
                      id="fullName" 
                      type="text" 
                      placeholder="Your full name" 
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                )}

                <div className="field full">
                  <label htmlFor="email">Email address</label>
                  <input 
                    id="email" 
                    type="email" 
                    placeholder="you@example.com" 
                    autoComplete="email" 
                    required
                    value={isRegister ? signupEmail : loginEmail}
                    onChange={(e) => isRegister ? setSignupEmail(e.target.value) : setLoginEmail(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="password">Password</label>
                  <div className="input-wrap">
                    <input 
                      id="password" 
                      type={isRegister ? (signupShowPassword ? 'text' : 'password') : (loginShowPassword ? 'text' : 'password')} 
                      placeholder="••••••••" 
                      autoComplete={isRegister ? "new-password" : "current-password"} 
                      required
                      value={isRegister ? signupPassword : loginPassword}
                      onChange={(e) => isRegister ? setSignupPassword(e.target.value) : setLoginPassword(e.target.value)}
                    />
                    <button 
                      className="password-toggle" 
                      type="button" 
                      onClick={() => isRegister ? setSignupShowPassword(!signupShowPassword) : setLoginShowPassword(!loginShowPassword)}
                    >
                      {isRegister ? (signupShowPassword ? 'HIDE' : 'SHOW') : (loginShowPassword ? 'HIDE' : 'SHOW')}
                    </button>
                  </div>
                </div>

                {isRegister && (
                  <>
                    <div className="field register-only" style={{ display: 'block' }}>
                      <label htmlFor="phone">Phone number</label>
                      <input 
                        id="phone" 
                        type="tel" 
                        placeholder="+94 77 123 4567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>

                    <div className="field register-only" style={{ display: 'block' }}>
                      <label htmlFor="school">School</label>
                      <input 
                        id="school" 
                        type="text" 
                        placeholder="School or institution"
                        value={school}
                        onChange={(e) => setSchool(e.target.value)}
                      />
                    </div>

                    <div className="field register-only" style={{ display: 'block' }}>
                      <label htmlFor="batch">A/L batch</label>
                      <input 
                        className="register-only" 
                        id="batch" 
                        type="text" 
                        placeholder="A/L batch"
                        style={{ display: 'block' }}
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                      />
                    </div>

                    <div className="field register-only full" style={{ display: 'block' }}>
                      <label htmlFor="address">Address</label>
                      <input 
                        id="address" 
                        type="text" 
                        placeholder="Street, city, country" 
                        autoComplete="street-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </div>
                  </>
                )}
              </div>

              {!isRegister && (
                <div className="under-row login-only" style={{ display: 'flex' }}>
                  <label className="remember"><input type="checkbox" /> Remember me</label>
                  <a href="#" id="forgot" onClick={(e) => { e.preventDefault(); setShowModal(true); }}>Forgot password?</a>
                </div>
              )}

              <button className="primary" id="submitBtn" type="submit" disabled={loading}>
                {loading ? 'Please wait…' : (isRegister ? 'Create my account' : 'Sign in to account')}
              </button>
              
              {(error || success) && (
                <p className="form-message" id="formMessage" aria-live="polite">
                  {error || success}
                </p>
              )}
            </form>
          </section>

          <section className="visual" id="visual" ref={visualRef}>
            <img src="/KEERTHI.jpg" alt="IC Surnameera campaign portrait" />
            <div className="visual-copy">
              <div className="line"></div>
              <h2>NOBODY<br /><span style={{ color: '#fff' }}>TALKS ABOUT</span><br />REAL LIFE<br />EXPERIENCE</h2>
              <p>Connect · Learn · Experience</p>
            </div>
          </section>
        </main>
      </div>

      <div className={`modal-backdrop ${showModal ? 'open' : ''}`} id="modalBackdrop" onClick={(e) => { if(e.target.id === 'modalBackdrop') setShowModal(false); }}>
        <div className="modal">
          <button className="close" id="closeModal" aria-label="Close" onClick={() => setShowModal(false)}>&times;</button>
          <div className="eyebrow">Account recovery</div>
          <h3>Reset your password</h3>
          <p>Enter your email and we'll send a secure password reset link.</p>
          <form id="resetForm" onSubmit={handleResetSubmit}>
            <div className="field">
              <label htmlFor="resetEmail">Email address</label>
              <input 
                id="resetEmail" 
                type="email" 
                placeholder="you@example.com" 
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>
            <button className="primary" type="submit" disabled={loading}>{loading ? 'Sending...' : 'Send reset link'}</button>
            {(error || success) && (
              <p className="form-message" id="resetMessage" style={{ color: error ? 'var(--orange-dark)' : 'green' }}>
                {error || success}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
