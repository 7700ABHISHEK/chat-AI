import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/http";

export default function AIChatbot() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: `Hello ${user?.name || user?.email}! I'm your AI assistant. Ask me anything!`,
      sender: "ai",
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputText.trim(),
      sender: "user",
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputText.trim();
    setInputText("");
    setIsLoading(true);

    try {
      console.log("🤖 Sending to Ollama:", currentInput);
      
      // Call Ollama AI API
      const response = await api.askAI(currentInput);
      
      console.log("✅ Ollama response:", response);
      
      const aiMessage = {
        id: Date.now() + 1,
        text: response.data.answer,
        sender: "ai",
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("❌ AI Error:", error);
      
      const errorMessage = {
        id: Date.now() + 1,
        text: `Sorry, I'm having trouble connecting to the AI service. Error: ${error.message}`,
        sender: "ai",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h2 style={styles.title}>🤖 AI Assistant</h2>
          <span style={styles.userInfo}>Logged in as: {user?.email}</span>
        </div>
        <div style={styles.headerRight}>
          <a href="/chat" style={styles.navLink}>👥 User Chat</a>
          <button onClick={logout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.messagesContainer}>
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              ...styles.messageRow,
              justifyContent: message.sender === "user" ? "flex-end" : "flex-start"
            }}
          >
            <div
              style={{
                ...styles.messageBubble,
                backgroundColor: message.sender === "user" ? "#007bff" : "#f1f3f4",
                color: message.sender === "user" ? "white" : "black"
              }}
            >
              <div style={styles.messageText}>{message.text}</div>
              <div style={styles.messageTime}>
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div style={{ ...styles.messageRow, justifyContent: "flex-start" }}>
            <div style={{ ...styles.messageBubble, backgroundColor: "#f1f3f4" }}>
              <div style={styles.typing}>AI is typing...</div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={styles.inputContainer}>
        <textarea
          style={styles.textInput}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          rows={2}
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          disabled={!inputText.trim() || isLoading}
          style={{
            ...styles.sendButton,
            opacity: (!inputText.trim() || isLoading) ? 0.5 : 1
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    maxWidth: "800px",
    margin: "0 auto",
    backgroundColor: "#fff",
    border: "1px solid #e1e5e9",
    borderRadius: "8px"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    borderBottom: "1px solid #e1e5e9",
    backgroundColor: "#f8f9fa"
  },
  headerLeft: {
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  title: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "600",
    color: "#333"
  },
  userInfo: {
    fontSize: "14px",
    color: "#666"
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  navLink: {
    padding: "8px 16px",
    backgroundColor: "#28a745",
    color: "white",
    textDecoration: "none",
    borderRadius: "4px",
    fontSize: "14px"
  },
  logoutBtn: {
    padding: "8px 16px",
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px"
  },
  messagesContainer: {
    flex: 1,
    padding: "20px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  messageRow: {
    display: "flex",
    width: "100%"
  },
  messageBubble: {
    maxWidth: "70%",
    padding: "12px 16px",
    borderRadius: "18px",
    boxShadow: "0 1px 2px rgba(0,0,0,0.1)"
  },
  messageText: {
    fontSize: "14px",
    lineHeight: "1.4",
    marginBottom: "4px"
  },
  messageTime: {
    fontSize: "11px",
    opacity: 0.7
  },
  typing: {
    fontSize: "14px",
    fontStyle: "italic",
    opacity: 0.7
  },
  inputContainer: {
    display: "flex",
    padding: "16px 20px",
    borderTop: "1px solid #e1e5e9",
    gap: "12px",
    alignItems: "flex-end"
  },
  textInput: {
    flex: 1,
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: "14px",
    resize: "none",
    fontFamily: "inherit"
  },
  sendButton: {
    padding: "12px 20px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500"
  }
};