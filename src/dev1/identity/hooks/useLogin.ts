"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/shared/lib/auth";
import { useSession } from "@/shared/hooks/useSession";
import type { LoginErrors, LoginForm } from "../types";
import { landingPath, validateLogin } from "../utils";

// Form state and submit for the login page. A signed-in user is sent to their own area.
export function useLogin() {
    const router = useRouter();
    const session = useSession();
    const [form, setForm] = useState<LoginForm>({ email: "", password: "" });
    const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
    const [error, setError] = useState<unknown>(null);
    const [busy, setBusy] = useState(false);

    // Runs after a successful login too, because login() stores the session.
    useEffect(() => {
        if (session) router.replace(landingPath(session.userType));
    }, [session, router]);

    const setField = (name: keyof LoginForm, value: string) =>
        setForm((previous) => ({ ...previous, [name]: value }));

    async function submit(event: FormEvent) {
        event.preventDefault();
        const errors = validateLogin(form);
        setFieldErrors(errors);
        setError(null);
        if (Object.keys(errors).length > 0) return;

        setBusy(true);
        try {
            await login(form.email.trim(), form.password);
        } catch (e) {
            setError(e); // {status, code, message}; for a wrong password the message is "Invalid email or password"
        } finally {
            setBusy(false);
        }
    }

    return { form, setField, fieldErrors, error, busy, redirecting: session !== null, submit };
}