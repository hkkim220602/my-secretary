import { createRoot } from "react-dom/client";
import { LoginForm } from "@/components/login-form";
import "./styles/tailwind.css";

function App() {
    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <LoginForm />
            </div>
        </div>
    );
}

createRoot(document.getElementById("root")!).render(<App />);
