import { useState } from "react";
import type { FormEvent } from "react";

// import { api } from "./api";

export function LoginForm({ onLogin }: { onLogin: (email: string) => void }) {
    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (pending) return;

        const fields = new FormData(event.currentTarget);

        setError("");
        setPending(true);

        // try {
        //     const user = await api<{ email: string }>("/login", {
        //         email: fields.get("email"),
        //         password: fields.get("password"),
        //     });

        //     onLogin(user.email);
        // } catch (error) {
        //     setError(error instanceof Error ? error.message : "로그인에 실패했습니다.");
        // } finally {
        //     setPending(false);
        // }
    }

    return (
        <main className="main-wrap main-wrap-login">
            <div className="main-inner">
                <form className="login-card" onSubmit={submit}>
                    <div className="title-login-top">
                        <span className="text">내비서 로그인</span>
                    </div>
                    <div className="description-login-top">
                        <span className="text">등록된 이메일로 로그인하세요.</span>
                    </div>
                    <div className="line-box-login-input">
                        <label className="label-login-email" htmlFor="email">
                            <span className="text">이메일</span>
                        </label>
                        <div className="box-input-text-wrap">
                            <div className="box-input-text-inner">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    placeholder="example@email.com"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                    <div className="line-box-login-input">
                        <label className="label-login-password" htmlFor="password">
                            <span className="text">비밀번호</span>
                        </label>
                        <div className="box-input-text-wrap">
                            <div className="box-input-text-inner">
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="message-alert-state" role="alert">
                            <span className="text">{error}</span>
                        </div>
                    )}

                    <div className="line-box-bottom-button">
                        <button type="submit" className="button-login" disabled={pending}>
                            <span className="text">{pending ? "로그인 중…" : "로그인"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}
