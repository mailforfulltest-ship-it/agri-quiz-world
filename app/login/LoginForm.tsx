"use client";

import { useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("Enter credentials to continue.");

  async function signIn() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setStatus("Supabase env missing hai. .env.local set karne ke baad login active hoga.");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setStatus(error ? error.message : "Logged in successfully.");
  }

  async function signUp() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setStatus("Supabase env missing hai. .env.local set karne ke baad signup active hoga.");
      return;
    }
    const { error } = await supabase.auth.signUp({ email, password });
    setStatus(error ? error.message : "Signup created. Email confirmation setting Supabase dashboard se manage hogi.");
  }

  async function googleLogin() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setStatus("Supabase env missing hai. .env.local set karne ke baad Google login active hoga.");
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` }
    });
  }

  return (
    <form className="card card-pad form">
      <div className="field">
        <label>Email</label>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="student@example.com" />
      </div>
      <div className="field">
        <label>Password</label>
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" />
      </div>
      <div className="hero-actions">
        <button className="btn" type="button" onClick={signIn}>Login</button>
        <button className="btn secondary" type="button" onClick={signUp}>Signup</button>
      </div>
      <button className="btn secondary" type="button" onClick={googleLogin}>Continue with Google</button>
      <p className="muted">{status}</p>
    </form>
  );
}
