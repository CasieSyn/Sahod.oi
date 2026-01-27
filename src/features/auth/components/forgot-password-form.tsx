"use client";

import { useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { forgotPassword } from "@/features/auth/actions/forgot-password";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPassword, null);

  return (
    <div className="fixed inset-0 w-full h-full flex justify-center items-center bg-gradient-to-br from-emerald-light via-background to-navy-light overflow-y-auto">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');

        .forgot-container {
          position: relative;
          width: 450px;
          background: #fff;
          margin: 20px;
          border-radius: 30px;
          box-shadow: 0 0 30px rgba(0, 0, 0, .2);
          overflow: hidden;
          padding: 40px;
          font-family: "Poppins", sans-serif;
        }

        .forgot-container h1 {
          font-size: 36px;
          margin: -10px 0;
          text-align: center;
          color: #333;
        }

        .forgot-container p {
          font-size: 14.5px;
          margin: 15px 0;
          text-align: center;
          color: #333;
        }

        .forgot-container .input-box {
          position: relative;
          margin: 30px 0;
        }

        .forgot-container .input-box input {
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

        .forgot-container .input-box input::placeholder {
          color: #888;
          font-weight: 400;
        }

        .forgot-container .input-box i {
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 20px;
        }

        .forgot-container .btn {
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

        .forgot-container .btn:hover {
          background: oklch(0.35 0.06 265);
        }

        .forgot-container .btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .forgot-container .back-link {
          text-align: center;
          margin-top: 20px;
        }

        .forgot-container .back-link a {
          font-size: 14.5px;
          color: oklch(0.27 0.07 265);
          text-decoration: none;
          font-weight: 500;
        }

        .forgot-container .back-link a:hover {
          text-decoration: underline;
        }

        @media screen and (max-width: 500px) {
          .forgot-container {
            width: calc(100% - 40px);
            padding: 30px 20px;
          }

          .forgot-container h1 {
            font-size: 30px;
          }
        }
      `}</style>

      <div className="forgot-container">
        <form action={formAction} suppressHydrationWarning>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
            <Image src="/Logo2.png" alt="Sahod.io" width={180} height={50} style={{ height: "48px", width: "auto" }} priority />
          </div>
          <h1>Forgot Password</h1>
          <p>Enter your email and we&apos;ll send you a reset link</p>

          {state?.error && (
            <div style={{ padding: "12px", marginBottom: "15px", backgroundColor: "#fee", border: "1px solid #fcc", borderRadius: "8px", color: "#c00", fontSize: "14px", textAlign: "center" }}>
              {state.error}
            </div>
          )}
          {state?.success && (
            <div style={{ padding: "12px", marginBottom: "15px", backgroundColor: "#efe", border: "1px solid #cfc", borderRadius: "8px", color: "#060", fontSize: "14px", textAlign: "center" }}>
              {state.success}
            </div>
          )}

          <div className="input-box" suppressHydrationWarning>
            <input
              type="email"
              name="email"
              placeholder="Email"
              required
              autoComplete="email"
              suppressHydrationWarning
            />
            <i><Mail size={20} /></i>
          </div>

          <button type="submit" className="btn" disabled={pending}>
            {pending ? "Sending..." : "Send Reset Link"}
          </button>

          <div className="back-link">
            <Link href="/login">Back to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
