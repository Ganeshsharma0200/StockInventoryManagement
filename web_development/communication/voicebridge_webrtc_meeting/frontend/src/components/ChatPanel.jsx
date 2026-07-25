import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function timeLabel(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function ChatPanel({ socket, roomId, profile }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    if (!socket) return undefined;

    const onMessage = (message) => {
      setMessages((current) => [...current, message]);
    };

    socket.on("chat-message", onMessage);
    return () => socket.off("chat-message", onMessage);
  }, [socket]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !socket) return;

    socket.emit("send-message", {
      roomId,
      text,
      sender: profile.name,
    });
    setDraft("");
  }

  return (
    <aside className="chat-panel">
      <header>
        <h2>Chat</h2>
        <span>{messages.length}</span>
      </header>

      <div className="message-list" ref={listRef}>
        {messages.length === 0 && <p className="empty-message">No messages yet</p>}
        {messages.map((message) => (
          <article
            className={`message ${message.sender === profile.name ? "own-message" : ""}`}
            key={message.id}
          >
            <div>
              <strong>{message.sender}</strong>
              <time>{timeLabel(message.createdAt)}</time>
            </div>
            <p>{message.text}</p>
          </article>
        ))}
      </div>

      <form className="chat-form" onSubmit={sendMessage}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Message"
          maxLength={600}
        />
        <button type="submit" title="Send message" disabled={!draft.trim()}>
          <SendHorizontal size={19} />
        </button>
      </form>
    </aside>
  );
}
