import React from "react";
import Sidebar from "../components/sidebar";
import Navbar from "../components/navbar";
import "../styles/Dashboard.css";
import { Outlet } from "react-router-dom";
function Dashboard({ setToken }) {
  return (
    <div className="dashboard-container">
      <Sidebar setToken={setToken} />
      <div className="main-content">
        <Navbar />
        <div className="content-area">
        <Outlet/>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
