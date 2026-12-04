import { useState, type ComponentProps, type FormEvent } from "react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type LoginSuccess = {
    email: string;
    accessToken: string;
};

type LoginFormProps = ComponentProps<"div"> & {
    onLogin?: (session: LoginSuccess) => void;
};

export function LoginForm({ className, onLogin, ...props }: LoginFormProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (pending) return;

        const trimmedEmail = email.trim();

        if (!trimmedEmail || !password) {
            setError("이메일과 비밀번호를 모두 입력해 주세요.");

            return;
        }

        setError("");
        setPending(true);

        try {
            const response = await fetch("http://127.0.0.1:8000/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: trimmedEmail, password }),
            });

            const data = (await response.json().catch(() => null)) as {
                email?: string;
                access_token?: string;
                detail?: string;
            } | null;

            if (!response.ok) {
                throw new Error(data?.detail || "로그인에 실패했습니다.");
            }

            if (!data?.email || !data?.access_token) {
                throw new Error("Supabase 로그인 승인 정보를 확인할 수 없습니다.");
            }

            onLogin?.({ email: data.email, accessToken: data.access_token });
        } catch (err) {
            if (err instanceof TypeError) {
                setError("인증 서버에 연결할 수 없습니다.");
            } else {
                setError(err instanceof Error ? err.message : "로그인에 실패했습니다.");
            }
        } finally {
            setPending(false);
        }
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card>
                <CardHeader>
                    <CardTitle>Login to your account</CardTitle>
                    <CardDescription>Enter your email below to login to your account</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="email">Email</FieldLabel>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    placeholder="m@example.com"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    disabled={pending}
                                    required
                                />
                            </Field>
                            <Field>
                                <div className="flex items-center">
                                    <FieldLabel htmlFor="password">Password</FieldLabel>
                                    <a
                                        href="#"
                                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                                    >
                                        Forgot your password?
                                    </a>
                                </div>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    disabled={pending}
                                    required
                                />
                            </Field>
                            {error && (
                                <p role="alert" className="text-sm font-medium text-destructive">
                                    {error}
                                </p>
                            )}
                            <Field>
                                <Button type="submit" disabled={pending}>
                                    {pending ? "로그인 확인 중..." : "Login"}
                                </Button>
                                <Button variant="outline" type="button" disabled={pending}>
                                    Login with Google
                                </Button>
                                <FieldDescription className="text-center">
                                    Don&apos;t have an account? <a href="#">Sign up</a>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
