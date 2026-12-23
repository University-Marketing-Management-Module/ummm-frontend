"use client";
import { useState } from "react";
import { signIn } from "../session";
import s from "../groups.module.css";
import { ErrorBox, explainError, type FriendlyError } from "./Ui";

export default function SignInCard({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<FriendlyError | null>(null);

  async function submit() {
    if (!email.trim() || !password) {
      setError({ message: "Enter your email and password." });
      return;
    }
    try {
      await signIn(email.trim(), password);
      onDone();
    } catch (e) {
      setError(explainError(e));
    }
  }

  return (
    <div className={s.panel}>
      <h2 className={s.panelTitle}>Staff sign in</h2>
      <ErrorBox error={error} />
      <input className={s.input} type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <input className={s.input} type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()} />
      <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={submit}>Sign in</button>
    </div>
  );
}