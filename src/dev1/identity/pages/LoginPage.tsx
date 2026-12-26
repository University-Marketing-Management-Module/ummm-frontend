"use client";
import { Button, ErrorMessage, Spinner, TextInput } from "@/shared/components";
import { useLogin } from "../hooks/useLogin";

// Sign-in for staff and applicants (SRS 2.6). The backend decides who is who.
export default function LoginPage() {
    const { form, setField, fieldErrors, error, busy, redirecting, submit } = useLogin();

    if (redirecting) return <Spinner text="Signing you in..." />;

    return (
        <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand">UMMM</span>
            <h1 className="mt-1 text-2xl font-bold text-gray-900">Sign in</h1>
            <p className="mb-5 mt-1 text-sm text-gray-500">Staff and applicants sign in here.</p>

            <form onSubmit={(e) => void submit(e)} noValidate>
                <ErrorMessage error={error} />
                <TextInput
                    label="Email"
                    type="email"
                    autoComplete="username"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    error={fieldErrors.email}
                />
                <TextInput
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setField("password", e.target.value)}
                    error={fieldErrors.password}
                />
                <Button type="submit" loading={busy} className="w-full">
                    Sign in
                </Button>
            </form>
        </div>
    );
}