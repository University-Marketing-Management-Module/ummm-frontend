"use client";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../hooks/useSession";
import type { UserType } from "../types/api";
import Spinner from "./Spinner";

type Props = { userType?: UserType; redirectTo?: string; children: ReactNode };

// Shows its content only to a logged-in user (of the given type, if one is set).
// Everyone else is sent to the login page.
//
//   <RequireAuth userType="STAFF">...staff page...</RequireAuth>
//
// This only hides the screen. The backend checks every request again.
export default function RequireAuth({ userType, redirectTo = "/login", children }: Props) {
    const session = useSession();
    const router = useRouter();
    const allowed = session !== null && (userType === undefined || session.userType === userType);

    useEffect(() => {
        if (!allowed) router.replace(redirectTo);
    }, [allowed, redirectTo, router]);

    if (!allowed) return <Spinner text="Checking your session..." />;
    return <>{children}</>;
}