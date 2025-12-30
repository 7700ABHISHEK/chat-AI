import React, { useEffect, useMemo, useState } from "react";
import { api } from "../api/http";
import { useAuth } from "../context/AuthContext";

export default function Chat() {
  const { user, logout } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);

  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const [text, setText] = useState("");
  const [err, setErr] = useState("");

  const activeConversation = useMemo(
    () => conversations.find((c) => c._id === activeId),
    [conversations, activeId]
  );

  function otherMember(conv) {
    if (!conv?.members) return null;
    return conv.members.find((m) => String(m._id) !== String(user?.id) && String(m._id) !== String(user?._id));
  }

  async function loadConversations() {
    const res = await api.listConversations();
    console.log("🔍 Conversations response:", res); // DEBUG LOG
    setConversations(res.data.conversations || []);
    if (!activeId && res.data.conversations?.length) {
      setActiveId(res.data.conversations[0]._id);
    }
  }

  async function loadMessages(conversationId) {
    if (!conversationId) return;
    const res = await api.getMessages(conversationId);
    console.log("🔍 Messages response:", res); // DEBUG LOG
    setMessages(res.data.messages || []);
  }

  useEffect(() => {
    loadConversations().catch((e) => setErr(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadMessages(activeId).catch((e) => setErr(e.message));
  }, [activeId]);

  async function onSearchUsers() {
    setErr("");
    if (!search.trim()) return setSearchResults([]);
    try {
      const res = await api.searchUsers(search.trim());
      setSearchResults(res.data.users || []);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function startConversationWith(userId) {
    setErr("");
    try {
      const res = await api.createConversation(userId);
      const conv = res.data.conversation;
      await loadConversations();
      setActiveId(conv._id);
      setSearch("");
      setSearchResults([]);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function send() {
    setErr("");
    if (!activeId) return;
    const t = text.trim();
    if (!t) return;
    try {
      console.log("🔍 Sending message:", { activeId, text: t }); // DEBUG LOG
      const res = await api.sendMessage(activeId, t);
      console.log("🔍 Send response:", res); // DEBUG LOG
      setMessages((prev) => [...prev, res.data.message]);
      setText("");
      await loadConversations();
    } catch (e) {
      console.error("❌ Send error:", e); // DEBUG LOG
      setErr(e.message);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.topbar}>
        <div>
          <b>Chat App</b> — {user?.email || "Me"}
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <a href="/ai-chat" style={{ padding: "8px 12px", backgroundColor: "#007bff", color: "white", textDecoration: "none", borderRadius: "4px", fontSize: "14px" }}>
            🤖 AI Chat
          </a>
          <button onClick={logout} style={styles.smallBtn}>Logout</button>
        </div>
      </div>

      {err ? <div style={styles.err}>{err}</div> : null}

      <div style={styles.layout}>
        {/* LEFT */}
        <div style={styles.left}>
          <div style={styles.panelTitle}>Conversations</div>

          <button onClick={loadConversations} style={styles.smallBtn}>Refresh</button>

          <div style={styles.list}>
            {conversations.map((c) => {
              const other = otherMember(c);
              const isActive = c._id === activeId;
              return (
                <div
                  key={c._id}
                  onClick={() => setActiveId(c._id)}
                  style={{
                    ...styles.item,
                    background: isActive ? "#eef2ff" : "transparent"
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{other?.email || "Unknown"}</div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    {c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleString() : "No messages yet"}
                  </div>
                </div>
              );
            })}
            {!conversations.length ? <div style={{ padding: 10, opacity: 0.7 }}>No conversations</div> : null}
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={styles.panelTitle}>Start new chat</div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                style={styles.input}
                placeholder="Search by email or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button onClick={onSearchUsers} style={styles.smallBtn}>Search</button>
            </div>

            <div style={styles.searchBox}>
              {searchResults.map((u) => (
                <div key={u._id} style={styles.searchItem}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{u.email}</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>{u.name}</div>
                  </div>
                  <button onClick={() => startConversationWith(u._id)} style={styles.smallBtn}>Chat</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={styles.right}>
          <div style={styles.panelTitle}>
            {activeConversation ? `Chat with: ${otherMember(activeConversation)?.email || "Unknown"}` : "Select a conversation"}
          </div>

          <div style={styles.messages}>
            {messages.map((m) => {
              const mine = String(m.senderId?._id) === String(user?.id) || String(m.senderId?._id) === String(user?._id);
              return (
                <div key={m._id} style={{ ...styles.bubbleRow, justifyContent: mine ? "flex-end" : "flex-start" }}>
                  <div style={{ ...styles.bubble, background: mine ? "#dcfce7" : "#f1f5f9" }}>
                    <div style={{ fontSize: 12, opacity: 0.65 }}>
                      {mine ? "You" : (m.senderId?.email || "User")} • {new Date(m.createdAt).toLocaleTimeString()}
                    </div>
                    <div>{m.text}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={styles.sendBar}>
            <input
              style={styles.input}
              placeholder="Type message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
            />
            <button onClick={send} style={styles.sendBtn}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", padding: 12, boxSizing: "border-box" },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  layout: { display: "grid", gridTemplateColumns: "320px 1fr", gap: 12 },
  left: { border: "1px solid #ddd", borderRadius: 12, padding: 12 },
  right: { border: "1px solid #ddd", borderRadius: 12, padding: 12, display: "flex", flexDirection: "column", minHeight: "80vh" },
  panelTitle: { fontWeight: 700, marginBottom: 8 },
  list: { marginTop: 10, borderTop: "1px solid #eee", paddingTop: 10 },
  item: { padding: 10, borderRadius: 10, cursor: "pointer", border: "1px solid #eee", marginBottom: 8 },
  messages: { flex: 1, overflow: "auto", border: "1px solid #eee", borderRadius: 12, padding: 10 },
  bubbleRow: { display: "flex", marginBottom: 8 },
  bubble: { maxWidth: "70%", padding: 10, borderRadius: 12, border: "1px solid #e5e7eb" },
  sendBar: { display: "flex", gap: 8, marginTop: 10 },
  input: { width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ccc" },
  sendBtn: { padding: "10px 16px", borderRadius: 10, border: "none", cursor: "pointer" },
  smallBtn: { padding: "8px 10px", borderRadius: 10, border: "1px solid #ddd", cursor: "pointer", background: "white" },
  err: { marginBottom: 10, color: "crimson" },
  searchBox: { marginTop: 10 },
  searchItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10, border: "1px solid #eee", borderRadius: 10, marginBottom: 8 }
};
