"use client";
import { useState, type FormEvent } from "react";
import { communicationApi } from "../api";

type Line = { sender: "BOT" | "VISITOR"; text: string };

// Floating public FAQ chat. Bottom left, because the counsellor button uses the bottom right.
export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setOpen(true);
    if (sessionId || busy) return;
    setBusy(true);
    setError("");
    try {
      const chat = await communicationApi.startChat();
      setSessionId(chat.sessionId);
      setLines([{ sender: "BOT", text: chat.reply }]);
    } catch {
      setError("The chat is not available. Please try again later.");
    }
    setBusy(false);
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message || !sessionId || busy) return;
    setBusy(true);
    setError("");
    try {
      const answer = await communicationApi.sendChatMessage(sessionId, message);
      setLines((list) => [...list, { sender: "VISITOR", text: message }, { sender: "BOT", text: answer.reply }]);
      setText("");
    } catch (e) {
      setError((e as { message?: string }).message ?? "The message was not sent.");
    }
    setBusy(false);
  }

  if (!open) {
    return (
      <button type="button" onClick={() => void start()}
        className="fixed bottom-5 left-5 z-40 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-lg">
        Ask a question
      </button>
    );
  }

  return (
    <section aria-label="UMMM Assistant"
      className="fixed bottom-5 left-5 z-50 flex w-80 max-w-[calc(100vw-2.5rem)] flex-col rounded-lg border border-gray-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <h2 className="font-semibold">UMMM Assistant</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
      </div>
      <div className="h-72 space-y-2 overflow-y-auto p-3 text-sm" aria-live="polite">
        {lines.map((line, i) => (
          <p key={i} className={`rounded p-2 ${line.sender === "BOT" ? "bg-gray-100" : "ml-8 bg-brand-light"}`}>
            {line.text}
          </p>
        ))}
        {error && <p role="alert" className="text-red-600">{error}</p>}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t p-2">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500}
          aria-label="Your message" placeholder="Type your message..."
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1.5 text-sm" />
        <button type="submit" disabled={busy || !sessionId}
          className="rounded bg-brand px-3 py-1.5 text-sm text-white disabled:opacity-50">Send</button>
      </form>
    </section>
  );
}
