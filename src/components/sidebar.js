import React from "react";
import "../styles/sidebar.css";
import { useNavigate } from "react-router-dom";

function Sidebar({ setToken }) {
   const navigate = useNavigate();
    const handleLogout = async () => {
    const refresh = localStorage.getItem("refresh");
    const access = localStorage.getItem("token");
  
    try {
      const response = await fetch("http://127.0.0.1:8000/api/logout/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({ refresh }),
      });
  
      // ✅ Read raw text instead of assuming JSON
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};
  
      if (response.ok) {
        alert("Logout successful!");
      } else {
        alert(data.error || "Logout failed!");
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
        <li onClick={() => navigate("/dashboard/services")}>🛠 Services</li>
        <li onClick={handleLogout}>Logout</li>
      </ul>
    </div>
  );
}

export default Sidebar;
