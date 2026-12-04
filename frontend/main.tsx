import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Chat } from "./Chat";
import { LoginForm } from "@/components/login-form";
import "./styles/tailwind.css";

type AuthSession = {
    email: string;
    accessToken: string;
};

function App() {
    const [session, setSession] = useState<AuthSession | null>(null);

    if (session) {
        return <Chat userEmail={session.email} onLogout={() => setSession(null)} />;
    }

    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <LoginForm onLogin={setSession} />
            </div>
        </div>
    );
}

createRoot(document.getElementById("root")!).render(<App />);
