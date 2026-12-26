"use client";
import { useState, type FormEvent } from "react";
import { Button, TextInput } from "@/shared/components";
import { signIn } from "../session";
import FadeIn from "./FadeIn";
import { ErrorBox, explainError, type FriendlyError } from "./Ui";

/** Centered staff authentication card styled to match the Dev 2 portal theme. */
export default function SignInCard({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError({ message: "Enter your email and password." });
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      onDone();
    } catch (e) {
      setError(explainError(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FadeIn>
      <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Session Required
        </span>
        <h2 className="mt-1 text-xl font-bold text-gray-900">Staff Sign In</h2>
        <p className="mt-1 text-xs text-gray-500">
          Sign in with your university staff account to continue managing records.
        </p>

        <form onSubmit={(e) => void submit(e)} className="mt-5">
          <ErrorBox error={error} onClose={() => setError(null)} />
          <TextInput
            label="Email address"
            type="email"
            placeholder="staff@ummm.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border-gray-300 px-3.5 py-2.5 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <TextInput
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border-gray-300 px-3.5 py-2.5 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <Button
            type="submit"
            loading={submitting}
            className="mt-1 w-full rounded-lg py-2.5 transition active:scale-[0.98]"
          >
            Sign In
          </Button>
        </form>
      </div>
    </FadeIn>
  );
}