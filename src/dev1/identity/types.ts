// Data shapes for the login form.
export interface LoginForm {
    email: string;
    password: string;
}

export type LoginErrors = Partial<Record<keyof LoginForm, string>>;