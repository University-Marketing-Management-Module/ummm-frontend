// Validation and routing helpers for login.
import type { UserType } from "@/shared/types/api";
import { EMAIL_PATTERN, MESSAGES, ROUTES } from "./constants";
import type { LoginErrors, LoginForm } from "./types";

// Returns one message per invalid field. An empty object means the form can be sent.
export function validateLogin(form: LoginForm): LoginErrors {
    const errors: LoginErrors = {};
    const email = form.email.trim();
    if (!email) errors.email = MESSAGES.emailRequired;
    else if (!EMAIL_PATTERN.test(email)) errors.email = MESSAGES.emailInvalid;
    if (!form.password) errors.password = MESSAGES.passwordRequired;
    return errors;
}

// Where a user lands after signing in.
export function landingPath(userType: UserType): string {
    return userType === "STAFF" ? ROUTES.staffHome : ROUTES.applicantHome;
}