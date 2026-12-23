"use client";

export default function ChatbotWidget() {
  return (
    <section className="w-full max-w-md rounded-lg border p-4 shadow-sm">
      <h2 className="text-lg font-semibold">UMMM Assistant</h2>

      <div className="my-4 min-h-40 rounded-md bg-gray-50 p-4">
        <p className="text-sm text-gray-600">
          Welcome! How can I help you today?
        </p>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Type your message..."
          className="min-w-0 flex-1 rounded-md border px-3 py-2"
          disabled
        />
        <button
          type="button"
          className="rounded-md bg-gray-400 px-4 py-2 text-white"
          disabled
        >
          Send
        </button>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Chat functionality will be implemented later.
      </p>
    </section>
  );
}
