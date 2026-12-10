"use client";

import React, { useState, useEffect, useRef, useTransition } from 'react';
import { useActionState } from 'react';
import Image from 'next/image';
import { Lock, Mail, Github, Facebook, Linkedin } from 'lucide-react';
import { toast } from 'sonner';
import { login } from '@/features/auth/actions/login';
import { signup } from '@/features/auth/actions/signup';
import { signInWithGoogle } from '@/features/auth/actions/google';

type LoginSignupFormProps = {
  /** True when /auth/callback sent the user back with ?error=auth */
  authError?: boolean;
};

const LoginSignupForm = ({ authError = false }: LoginSignupFormProps) => {
  const [isActive, setIsActive] = useState(false);
  const [googlePending, startGoogleTransition] = useTransition();

  const handleGoogleClick = () => {
    startGoogleTransition(async () => {
      await signInWithGoogle();
    });
  };
  const [loginState, loginAction, loginPending] = useActionState(login, null);
  const [signupState, signupAction, signupPending] = useActionState(signup, null);
  const lastProcessedSignupState = useRef<typeof signupState>(null);

  // Handle successful registration
  useEffect(() => {
    if (signupState && signupState !== lastProcessedSignupState.current) {
      lastProcessedSignupState.current = signupState;
      if (signupState.success) {
        toast.success(signupState.message || "Account created successfully! You can now login.");
        // Switch to login panel after showing toast
        setTimeout(() => {
          setIsActive(false);
        }, 1500);
      }
    }
  }, [signupState]);

  const handleRegisterClick = () => {
    setIsActive(true);
  };

  const handleLoginClick = () => {
    setIsActive(false);
  };

  return (
    <div className="fixed inset-0 w-full h-full flex justify-center items-center bg-gradient-to-br from-emerald-light via-background to-navy-light overflow-y-auto">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: "Poppins", sans-serif;
          text-decoration: none;
          list-style: none;
        }

        .container {
          position: relative;
          width: 850px;
          height: 550px;
          background: #fff;
          margin: 20px;
          border-radius: 30px;
          box-shadow: 0 0 30px rgba(0, 0, 0, .2);
          overflow: hidden;
        }

        .container h1 {
          font-size: 36px;
          margin: -10px 0;
        }

        .container p {
          font-size: 14.5px;
          margin: 15px 0;
        }

        .form-container {
          width: 100%;
        }

        .form-box {
          position: absolute;
          right: 0;
          width: 50%;
          height: 100%;
          background: #fff;
          display: flex;
          align-items: center;
          color: #333;
          text-align: center;
          padding: 40px;
          z-index: 1;
          transition: .6s ease-in-out 1.2s, visibility 0s 1s;
        }

        .container.active .form-box {
          right: 50%;
        }

        .form-box.register {
          visibility: hidden;
        }

        .container.active .form-box.register {
          visibility: visible;
        }

        .input-box {
          position: relative;
          margin: 30px 0;
        }

        .input-box input {
          width: 100%;
          padding: 13px 50px 13px 20px;
          background: #eee;
          border-radius: 8px;
          border: none;
          outline: none;
          font-size: 16px;
          color: #333;
          font-weight: 500;
        }

        .input-box input::placeholder {
          color: #888;
          font-weight: 400;
        }

        .input-box i {
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 20px;
        }

        .forgot-link {
          margin: -15px 0 15px;
        }

        .forgot-link a {
          font-size: 14.5px;
          color: #333;
        }

        .btn {
          width: 100%;
          height: 48px;
          background: oklch(0.27 0.07 265);
          border-radius: 8px;
          box-shadow: 0 0 10px rgba(0, 0, 0, .1);
          border: none;
          cursor: pointer;
          font-size: 16px;
          color: #fff;
          font-weight: 600;
        }

        .btn:hover {
          background: oklch(0.35 0.06 265);
        }

        .social-icons {
          display: flex;
          justify-content: center;
        }

        .social-icons a,
        .social-icons button {
          display: inline-flex;
          padding: 10px;
          border: 2px solid #ccc;
          border-radius: 8px;
          font-size: 24px;
          color: #333;
          margin: 0 8px;
        }

        .social-icons button {
          background: transparent;
          cursor: pointer;
        }

        .social-icons button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .toggle-box {
          position: absolute;
          width: 100%;
          height: 100%;
        }

        .toggle-box::before {
          content: '';
          position: absolute;
          left: -250%;
          width: 300%;
          height: 100%;
          background: oklch(0.27 0.07 265);
          border-radius: 150px;
          z-index: 2;
          transition: 1.8s ease-in-out;
        }

        .container.active .toggle-box::before {
          left: 50%;
        }

        .toggle-panel {
          position: absolute;
          width: 50%;
          height: 100%;
          color: #fff;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 2;
          transition: .6s ease-in-out;
        }

        .toggle-panel.toggle-left {
          left: 0;
          transition-delay: 1.2s;
        }

        .container.active .toggle-panel.toggle-left {
          left: -50%;
          transition-delay: .6s;
        }

        .toggle-panel.toggle-right {
          right: -50%;
          transition-delay: .6s;
        }

        .container.active .toggle-panel.toggle-right {
          right: 0;
          transition-delay: 1.2s;
        }

        .toggle-panel p {
          margin-bottom: 20px;
        }

        .toggle-panel .btn {
          width: 160px;
          height: 46px;
          background: transparent;
          border: 2px solid #fff;
          box-shadow: none;
        }

        @media screen and (max-width: 650px) {
          .container {
            height: calc(100vh - 40px);
          }

          .form-box {
            bottom: 0;
            width: 100%;
            height: 70%;
          }

          .container.active .form-box {
            right: 0;
            bottom: 30%;
          }

          .toggle-box::before {
            left: 0;
            top: -270%;
            width: 100%;
            height: 300%;
            border-radius: 20vw;
          }

          .container.active .toggle-box::before {
            left: 0;
            top: 70%;
          }

          .container.active .toggle-panel.toggle-left {
            left: 0;
            top: -30%;
          }

          .toggle-panel {
            width: 100%;
            height: 30%;
          }

          .toggle-panel.toggle-left {
            top: 0;
          }

          .toggle-panel.toggle-right {
            right: 0;
            bottom: -30%;
          }

          .container.active .toggle-panel.toggle-right {
            bottom: 0;
          }
        }

        @media screen and (max-width: 400px) {
          .form-box {
            padding: 20px;
          }

          .toggle-panel h1 {
            font-size: 30px;
          }
        }
      `}</style>

      <div className={`container ${isActive ? 'active' : ''}`}>
        {/* Login Form */}
        <div className="form-box login">
          <form action={loginAction} className="form-container" suppressHydrationWarning>
            <div style={{display: 'flex', justifyContent: 'center', marginBottom: '20px'}}>
              <Image src="/Logo2.png" alt="Sahod.io" width={180} height={50} style={{height: '48px', width: 'auto'}} priority />
            </div>
            <h1>Login</h1>
            {authError && !loginState?.error && (
              <div style={{padding: '12px', marginBottom: '15px', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '8px', color: '#c00', fontSize: '14px'}}>
                Sign-in failed. Please try again.
              </div>
            )}
            {loginState?.error && (
              <div style={{padding: '12px', marginBottom: '15px', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '8px', color: '#c00', fontSize: '14px'}}>
                {loginState.error}
              </div>
            )}
            <div className="input-box" suppressHydrationWarning>
              <input type="email" name="email" placeholder="Email" required autoComplete="email" suppressHydrationWarning />
              <i><Mail size={20} /></i>
            </div>
            <div className="input-box" suppressHydrationWarning>
              <input type="password" name="password" placeholder="Password" required autoComplete="current-password" suppressHydrationWarning />
              <i><Lock size={20} /></i>
            </div>
            <div className="forgot-link">
              <a href="/forgot-password">Forgot Password?</a>
            </div>
            <button type="submit" className="btn" disabled={loginPending}>
              {loginPending ? 'Signing in...' : 'Login'}
            </button>
            <p>or login with social platforms</p>
            <div className="social-icons">
              <button type="button" aria-label="Continue with Google" onClick={handleGoogleClick} disabled={googlePending}><span style={{color: '#db4437'}}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg></span></button>
              <a href="#"><Facebook size={24} color="#1877f2" /></a>
              <a href="#"><Github size={24} /></a>
              <a href="#"><Linkedin size={24} color="#0077b5" /></a>
            </div>
          </form>
        </div>

        {/* Register Form */}
        <div className="form-box register">
          <form action={signupAction} className="form-container" suppressHydrationWarning>
            <div style={{display: 'flex', justifyContent: 'center', marginBottom: '20px'}}>
              <Image src="/Logo2.png" alt="Sahod.io" width={180} height={50} style={{height: '48px', width: 'auto'}} priority />
            </div>
            <h1>Registration</h1>
            {signupState?.error && (
              <div style={{padding: '12px', marginBottom: '15px', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '8px', color: '#c00', fontSize: '14px'}}>
                {signupState.error}
              </div>
            )}
            <div className="input-box" style={{marginBottom: signupState?.fieldErrors?.email ? '10px' : '30px'}} suppressHydrationWarning>
              <input type="email" name="email" placeholder="Email" required autoComplete="email" suppressHydrationWarning />
              <i><Mail size={20} /></i>
            </div>
            {signupState?.fieldErrors?.email && (
              <div style={{color: '#c00', fontSize: '12px', marginTop: '-5px', marginBottom: '15px'}}>{signupState.fieldErrors.email}</div>
            )}
            <div className="input-box" style={{marginBottom: '10px'}} suppressHydrationWarning>
              <input type="password" name="password" placeholder="Password" required minLength={8} autoComplete="new-password" suppressHydrationWarning />
              <i><Lock size={20} /></i>
            </div>
            <div style={{fontSize: '11px', color: '#666', marginBottom: signupState?.fieldErrors?.password ? '5px' : '15px'}}>
              Min 8 chars, uppercase, lowercase, number
            </div>
            {signupState?.fieldErrors?.password && (
              <div style={{color: '#c00', fontSize: '12px', marginBottom: '15px'}}>{signupState.fieldErrors.password}</div>
            )}
            <div className="input-box" style={{marginBottom: signupState?.fieldErrors?.confirmPassword ? '10px' : '30px'}} suppressHydrationWarning>
              <input type="password" name="confirmPassword" placeholder="Confirm Password" required minLength={8} autoComplete="new-password" suppressHydrationWarning />
              <i><Lock size={20} /></i>
            </div>
            {signupState?.fieldErrors?.confirmPassword && (
              <div style={{color: '#c00', fontSize: '12px', marginTop: '-5px', marginBottom: '15px'}}>{signupState.fieldErrors.confirmPassword}</div>
            )}
            <button type="submit" className="btn" disabled={signupPending}>
              {signupPending ? 'Creating account...' : 'Register'}
            </button>
            <p>or register with social platforms</p>
            <div className="social-icons">
              <button type="button" aria-label="Continue with Google" onClick={handleGoogleClick} disabled={googlePending}><span style={{color: '#db4437'}}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg></span></button>
              <a href="#"><Facebook size={24} color="#1877f2" /></a>
              <a href="#"><Github size={24} /></a>
              <a href="#"><Linkedin size={24} color="#0077b5" /></a>
            </div>
          </form>
        </div>

        {/* Toggle Box */}
        <div className="toggle-box">
          <div className="toggle-panel toggle-left">
            <h1>Hello, Welcome!</h1>
            <p>Don&apos;t have an account?</p>
            <button className="btn register-btn" onClick={handleRegisterClick}>
              Register
            </button>
          </div>
          <div className="toggle-panel toggle-right">
            <h1>Welcome Back!</h1>
            <p>Already have an account?</p>
            <button className="btn login-btn" onClick={handleLoginClick}>
              Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSignupForm;
