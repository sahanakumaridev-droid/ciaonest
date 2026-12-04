"use client";

import { useState } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { sendChatMessage } from "@/lib/api/services/ai.service";

export default function SiteChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi — ask me about CiaoNest search, verified listings, accounts, landlords, or support.",
    },
  ]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setBusy(true);
    try {
      const history = next
        .filter((m) => m.role === "user" || m.role === "assistant")
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));
      const data = await sendChatMessage({ message: text, history });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer || "I don't have that information." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Chat is temporarily unavailable. Please try Help, Contact, or email info@ciaonest.com.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] right-4 z-[1096] sm:right-6">
      {open && (
        <div className="mb-3 flex h-[min(28rem,70vh)] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0A1628]/95 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div>
              <p className="text-sm font-bold text-white">CiaoNest Help</p>
              <p className="text-[10px] text-white/50">Help with CiaoNest housing</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-white/60 hover:text-white transition-transform duration-160 active:scale-95"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
            {messages.map((m, i) => (
              <div
                key={`${m.role}-${i}`}
                className={`max-w-[90%] rounded-2xl px-3 py-2 text-[13px] leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto bg-[#A51C30] text-white"
                    : "bg-white/8 text-white/90"
                }`}
              >
                {m.content}
              </div>
            ))}
            {busy && (
              <div className="inline-flex items-center gap-1.5 rounded-2xl bg-white/8 px-3 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce [animation-duration:0.65s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce [animation-duration:0.65s] [animation-delay:80ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce [animation-duration:0.65s] [animation-delay:160ms]" />
              </div>
            )}
          </div>
          <form
            className="flex items-center gap-2 border-t border-white/10 p-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about CiaoNest…"
              className="h-10 flex-1 rounded-xl bg-white/8 px-3 text-sm text-white placeholder:text-white/35 outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A51C30] text-white disabled:opacity-50 transition-transform duration-160 active:scale-95"
              aria-label="Send"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-transparent transition-transform duration-160 ease-out hover:scale-[1.04] active:scale-95"
        aria-label={open ? "Close CiaoNest help chat" : "Open CiaoNest help chat"}
      >
        {open ? (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E24B61] text-white shadow-[0_8px_20px_rgba(0,0,0,0.4)]">
            <X className="h-4 w-4" />
          </span>
        ) : (
          <img
            src="/chatbot-mascot.png"
            alt=""
            className="h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
          />
        )}
      </button>
    </div>
  );
}
