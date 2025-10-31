import React, {useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/login";
import Register from "./components/Register";
import Dashboard from "./pages/Dashboard";
import ServiceManagement from "./components/Service";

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
          <Route path="/dashboard/services" element={<ServiceManagement />} />
      </Routes>
    </Router>
  );
}

export default App;
