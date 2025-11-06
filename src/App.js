import React, {useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/login";
import Register from "./components/Register";
import Dashboard from "./pages/Dashboard";
import ServiceManagement from "./components/Service";
import UserManagement from "./components/User";
import BookingManagement from "./components/Booking";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  useEffect(() => {
  setToken(localStorage.getItem("token"));
}, []);
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login setToken={setToken} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={token ? <Dashboard setToken={setToken} /> : <Navigate to="/login" />} />
        <Route path="/services" element={<ServiceManagement setToken={setToken} />} />
        <Route path="/users" element={<UserManagement setToken={setToken} />} />
         <Route path="/bookings" element={<BookingManagement setToken={setToken} />} />
      </Routes>
    </Router>
  );
}

export default App;
