
import "../styles/sidebar.css";
import MessageBox from "./Messagebox";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Sidebar({ setToken }) {
   const navigate = useNavigate();
   const [msg, setMsg] = useState({ open: false, text: "", type: "info" });
    const handleLogout = async () => {
    const refresh = localStorage.getItem("refresh");
    const access = localStorage.getItem("token");
  
    try {
      const response = await fetch("http://192.168.1.10:8000/api/logout/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({ refresh }),
      });
  
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};
  
      if (response.ok) {
        setMsg({ open: true, text: "Logout successful!", type: "success" });
      } else {
        setMsg({ open: true, text: data.error || "Logout failed!", type: "error" });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
     
      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      setToken(null);
      navigate("/login");
    }
  };
  
  return (
    <div className="sidebar">
      <h2 className="logo">Admin Panel</h2>
      <ul>
        <li onClick={() => navigate("/users")}>Users</li>
        <li onClick={() => navigate("/services")}>🛠 Services</li>
        <li onClick={() => navigate("/bookings")}>📅 Bookings</li>
        <li onClick={handleLogout}>Logout</li>
      </ul>
      <MessageBox
  open={msg.open}
  message={msg.text}
  severity={msg.type}
  onClose={() => setMsg({ ...msg, open: false })}
/>
    </div>
    
  );
}

export default Sidebar;
