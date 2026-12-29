// Fixed values for login: routes and messages.
export const ROUTES = {
    login: "/login",
    staffHome: "/staff",
    applicantHome: "/applicant",
} as const;

// Simple shape check (something@something.tld). The backend checks the account itself.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MESSAGES = {
    emailRequired: "Enter your email address.",
    emailInvalid: "Enter a valid email address.",
    passwordRequired: "Enter your password.",
} as const;