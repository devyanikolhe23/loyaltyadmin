import React from "react";
import Sidebar from "../components/sidebar";
import Navbar from "../components/navbar";
import "../styles/Dashboard.css";

function Dashboard({ setToken }) {
  return (
    <div className="dashboard-container">
      <Sidebar setToken={setToken} />
      <div className="main-content">
        <Navbar />
        <div className="content-area">
        
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
