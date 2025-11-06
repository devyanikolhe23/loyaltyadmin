import React, { useState } from "react";
import { TextField, Button, Box, Typography, Link } from "@mui/material";
import { useNavigate } from "react-router-dom";
import MessageBox from "./Messagebox";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone_number, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirm_password, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState({ open: false, text: "", type: "info" });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirm_password) {
        setMsg({ open: true, text: "Passwords do not match!", type: "error" });
        return;
  }

    const response = await fetch("http://192.168.1.10:8000/api/admin/register/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email,phone_number, password,confirm_password}),
    });

    const data = await response.json();
    if (response.ok) {
      setMsg({ open: true, text: "Registration successful!", type: "success" });
      navigate("/login");
    } else {
      setMsg({ open: true, text: "Error: " + JSON.stringify(data), type: "error" });
    }
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="center" mt={8}>
      <Typography variant="h5">Admin Register</Typography>

      <Box component="form" onSubmit={handleRegister} sx={{ mt: 2, width: 300 }}>
        <TextField
          label="Username"
          fullWidth
          margin="normal"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <TextField
          label="Email"
          fullWidth
          margin="normal"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="PhoneNumber"
          fullWidth
          margin="normal"
          value={phone_number}
          onChange={(e) => setPhoneNumber(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          fullWidth
          margin="normal"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <TextField
          label="ConfirmPassword"
          type="password"
          fullWidth
          margin="normal"
          value={confirm_password}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
          Register
        </Button>

        <Typography align="center" mt={2}>
          Already have an account?{" "}
          <Link onClick={() => navigate("/login")} sx={{ cursor: "pointer" }}>
            Login here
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

export default Register;
