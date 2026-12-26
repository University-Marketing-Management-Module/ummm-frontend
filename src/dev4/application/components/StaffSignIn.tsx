"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button, ErrorMessage, TextInput } from "@/shared/components";
import { login, logout } from "@/shared/lib/auth";
import PageShell from "@/dev4/common/PageShell";
import { MESSAGES } from "../constants";

// Temporary staff sign-in for the staff screens of this module, until the shared /login page exists.
// After a successful login the session hook of the page shows the screen by itself.
export default function StaffSignIn() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<unknown>(null);

    async function signIn(event: FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
            const session = await login(email.trim(), password);
            if (session.userType !== "STAFF") {
                logout();
                setError(MESSAGES.notStaff);
            }
        } catch (e) {
            setError(e);
        } finally {
            setBusy(false);
        }
    }

    return (
        <PageShell label="Staff" title="Sign in">
            <form onSubmit={signIn} className="max-w-sm">
                <ErrorMessage error={error} />
                <TextInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <TextInput label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <Button type="submit" loading={busy}>Sign in</Button>
            </form>
        </PageShell>
    );
}