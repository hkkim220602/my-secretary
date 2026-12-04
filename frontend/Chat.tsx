import { useEffect, useRef, useState, type SubmitEvent } from "react";

type Message = { role: string; text: string };
type ChatResponse = { answer: string };
type ChatProps = {
    userEmail?: string;
    onLogout?: () => void;
};

export function Chat({ userEmail, onLogout }: ChatProps) {
    // getter, setter
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState<Message[]>([]); // ([]) 비어있는 칸은 커서의 깜빡이 유효
    const [sending, setSending] = useState(false);

    const conversation = useRef<HTMLElement>(null);

    useEffect(() => {
        const panel = conversation.current;

        if (panel) panel.scrollTop = panel.scrollHeight;
    }, [messages, sending]);

    // async function *함수가 아닌 메서드 처리
    async function sendQuestion(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const text = question.trim();

        if (!text || sending) return;

        setMessages((previous) => [...previous, { role: "나", text }]);
        setQuestion("");
        setSending(true);

        try {
            const response = await fetch("http://127.0.0.1:8000/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question: text }),
            });

            if (!response.ok) throw new Error("요청 실패");

            const { answer }: ChatResponse = await response.json();

            setMessages((previous) => [...previous, { role: "내비서", text: answer }]);
        } catch {
            setMessages((previous) => [...previous, { role: "오류", text: "백엔드에 연결할 수 없습니다." }]);
        } finally {
            setSending(false);
        }
    }

    return (
        <main
            style={{
                display: "flex",
                flexDirection: "column",
                height: "calc(100dvh - 16px)",
                maxWidth: 760,
                marginInline: "auto",
                paddingInline: 12,
                boxSizing: "border-box",
                fontFamily: "system-ui, sans-serif",
            }}
        >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBlock: 8 }}>
                <span className="text">내비서</span>
                {userEmail && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                        <span>{userEmail}</span>
                        {onLogout && (
                            <button type="button" onClick={onLogout}>
                                로그아웃
                            </button>
                        )}
                    </div>
                )}
            </div>
            <section
                ref={conversation}
                role="log"
                aria-label="대화 기록"
                style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowWrap: "anywhere" }}
            >
                {messages.map((message, index) => (
                    <article
                        key={index}
                        aria-label={message.role === "나" ? "내 질문" : message.role}
                        style={{
                            marginBlock: message.role === "나" ? "24px 12px" : "0 24px",
                            whiteSpace: "pre-wrap",
                            lineHeight: 1.6,
                            ...(message.role === "나" && {
                                width: "fit-content",
                                maxWidth: "80%",
                                marginLeft: "auto",
                                background: "#edf2f7",
                                borderRadius: 12,
                                padding: "8px 12px",
                            }),
                        }}
                    >
                        {message.role !== "나" && <strong>{message.role}</strong>}
                        <div>{message.text}</div>
                    </article>
                ))}
                {sending && <p>내비서가 답변을 준비하고 있습니다.</p>}
            </section>
            <form onSubmit={sendQuestion} style={{ display: "flex", alignItems: "center", gap: 8, paddingBlock: 8 }}>
                <label htmlFor="question">질문</label>
                <input
                    id="question"
                    placeholder="한국 수도는 어디야?"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    required
                    style={{ flex: 1, minWidth: 0 }}
                />
                <button disabled={sending} type="submit">
                    <span className="text">{sending ? "응답 대기 중" : "보내기"}</span>
                </button>
            </form>
        </main>
    );
}
