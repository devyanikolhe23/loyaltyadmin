import React, { useState } from "react";
import { TextField, Button, Box, Typography, Link } from "@mui/material";
import { useNavigate } from "react-router-dom";
import MessageBox from "../components/Messagebox";

function Login({ setToken }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState({ open: false, text: "", type: "info" });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const response = await fetch("http://192.168.1.10:8000/api/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, device: "web" }),
    });

    const data = await response.json();
    if (response.ok) {
      localStorage.setItem("token", data.tokens.access);
      localStorage.setItem("refresh", data.tokens.refresh);
      setToken(data.tokens.access);
      setMsg({ open: true, text: "Login successful!", type: "success" });
      setTimeout(() => navigate("/"), 1000);
    } else {
      setMsg({ open: true, text: data.error || "Login failed!", type: "error" });
    }
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="center" mt={8}>
      <Typography variant="h5">Admin Login</Typography>

      <Box component="form" onSubmit={handleLogin} sx={{ mt: 2, width: 300 }}>
        <TextField
          label="Username"
          fullWidth
          margin="normal"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          fullWidth
          margin="normal"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
          Login
        </Button>

        <Typography align="center" mt={2}>
          Don’t have an account?{" "}
          <Link onClick={() => navigate("/register")} sx={{ cursor: "pointer" }}>
            Register here
          </Link>
        </Typography>
      </Box>

      <MessageBox
        open={msg.open}
        message={msg.text}
        severity={msg.type}
        onClose={() => setMsg({ ...msg, open: false })}
      />
    </Box>
  );
}

export default Login;
