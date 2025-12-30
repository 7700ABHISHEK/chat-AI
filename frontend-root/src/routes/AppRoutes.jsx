import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Chat from "../pages/Chat";
import AIChatbot from "../pages/AIChatbot";
import { useAuth } from "../context/AuthContext";

function Private({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/ai-chat" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/chat"
        element={
          <Private>
            <Chat />
          </Private>
        }
      />
      <Route
        path="/ai-chat"
        element={
          <Private>
            <AIChatbot />
          </Private>
        }
      />
      <Route path="*" element={<Navigate to="/ai-chat" replace />} />
    </Routes>
  );
}
