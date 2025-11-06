import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Modal,
  Checkbox,
  Snackbar,
  Alert,
  TablePagination,
} from "@mui/material";
import Sidebar from "../components/sidebar";
import Navbar from "../components/navbar";

const BASE = "http://192.168.1.10:8000";

const UserManagement = ({ setToken }) => {
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalCount, setTotalCount] = useState(0);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    phone_number: "",
    password: "",
    is_customer: true,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const token = localStorage.getItem("token");

  const showMessage = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

 
  const fetchUsers = useCallback(async () => {
    try {
      const url = `${BASE}/users/?page=${page + 1}&page_size=${rowsPerPage}`;
      const res = await fetch(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!res.ok) {
        console.error("Failed to fetch users:", res.status);
        showMessage(`Failed to fetch users (${res.status})`, "error");
        return;
      }

      const data = await res.json();
      const userList = Array.isArray(data) ? data : data.results || [];
      const count = Array.isArray(data) ? userList.length : data.count || userList.length;

      setUsers(userList);
      setTotalCount(count);
    } catch (err) {
      console.error("Error fetching users:", err);
      showMessage("Network error while fetching users", "error");
    }
  }, [page, rowsPerPage, token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

 
  const handleOpen = (user = null) => {
    if (user) {
      setEditMode(true);
      setSelectedUser(user);
      setFormData({
        username: user.username,
        email: user.email,
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        phone_number: user.phone_number || "",
        password: "",
        is_customer: user.is_customer,
      });
    } else {
      setEditMode(false);
      setSelectedUser(null);
      setFormData({
        username: "",
        email: "",
        first_name: "",
        last_name: "",
        phone_number: "",
        password: "",
        is_customer: true,
      });
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);
  const validateForm = () => {
    const { username, email, password, phone_number } = formData;

    if (!username.trim()) return "Username is required.";
    if (!email.trim()) return "Email is required.";

    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Please enter a valid email address.";

    
    if (!editMode && password.trim().length < 6)
      return "Password must be at least 6 characters.";

   
    if (phone_number && !/^[0-9]+$/.test(phone_number))
      return "Phone number must contain only digits.";

    return null; 
  };


  
  const handleSubmit = async (e) => {
    e.preventDefault();
  const error = validateForm();
    if (error) {
      showMessage(error, "error");
      return;
   } 
    try { 
      const method = editMode ? "PATCH" : "POST";
      const url = editMode
        ? `${BASE}/users/${selectedUser.id}/`
        : `${BASE}/users/`;

      const payload = { ...formData };
      if (editMode) {
        delete payload.password; 
    }
      payload.is_staff = !payload.is_customer;
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        console.error("Save failed:", res.status, errData);
        if (errData.password) {
        showMessage(errData.password[0], "error");
      } else if (errData.detail) {
        showMessage(errData.detail, "error");
      } else {
        showMessage("Save failed", "error");
      }
      return;
    }
      

      showMessage(editMode ? "User updated!" : "User added!", "success");
      handleClose();
      fetchUsers();
    } catch (err) {
      console.error("Submit error:", err);
      showMessage("Network error while saving", "error");
    }
  };

  
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const res = await fetch(`${BASE}/users/${id}/`, {
        method: "DELETE",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });

      if (!res.ok) {
        console.error("Delete failed", res.status);
        showMessage("Failed to delete user", "error");
        return;
      }

      showMessage("User deleted!", "success");
      fetchUsers();
    } catch (err) {
      console.error("Delete error:", err);
      showMessage("Network error while deleting", "error");
    }
  };

  
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    const v = parseInt(event.target.value, 10);
    setRowsPerPage(v);
    setPage(0);
  };

 
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Sidebar setToken={setToken} />

      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", ml: "240px" }}>
        <Navbar />

        <Box sx={{ padding: "30px", mt: "80px" }}>
          <Paper elevation={4} sx={{ p: 4, borderRadius: 3, backgroundColor: "white" }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h5" fontWeight={600}>
                👥 User Management
              </Typography>
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleOpen()}
                sx={{ borderRadius: 2, fontWeight: 600, textTransform: "none", boxShadow: 2 }}
              >
                + Add User
              </Button>
            </Box>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2, overflow: "hidden" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Username</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Email</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Phone</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Role</TableCell>
                    <TableCell align="center" sx={{ color: "white", fontWeight: 600 }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {users.length > 0 ? (
                    users.map((user, index) => (
                      <TableRow
                        key={user.id}
                        sx={{
                          backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                          "&:hover": { backgroundColor: "#e3f2fd", transition: "0.2s" },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 500 }}>{user.username}</TableCell>
                        <TableCell sx={{ color: "#555" }}>{user.email}</TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{user.phone_number}</TableCell>
                        <TableCell>{user.is_staff ? "Admin" : user.is_customer ? "Customer" : "User"}</TableCell>
                        <TableCell align="center">
                          <Button
                            variant="outlined"
                            color="info"
                            size="small"
                            onClick={() => handleOpen(user)}
                            sx={{ textTransform: "none", borderRadius: 2, mr: 1, fontWeight: 500 }}
                          >
                            ✏️ Edit
                          </Button>
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() => handleDelete(user.id)}
                            sx={{ textTransform: "none", borderRadius: 2, fontWeight: 500 }}
                          >
                            🗑 Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">No users found.</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{ borderTop: "1px solid #ddd", backgroundColor: "#fff", borderRadius: "0 0 12px 12px" }}
            />
          </Paper>
        </Box>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Modal open={open} onClose={handleClose}>
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 420,
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" mb={2} fontWeight={600}>
            {editMode ? "Edit User" : "Add New User"}
          </Typography>
          <TextField label="Username" name="username" fullWidth value={formData.username} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Email" name="email" fullWidth value={formData.email} onChange={handleChange} sx={{ mb: 2 }} />
          {!editMode && (
            <TextField label="Password" name="password" type="password" fullWidth value={formData.password} onChange={handleChange} sx={{ mb: 2 }} />
          )}
          <TextField label="First Name" name="first_name" fullWidth value={formData.first_name} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Last Name" name="last_name" fullWidth value={formData.last_name} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Phone Number" name="phone_number" fullWidth value={formData.phone_number} onChange={handleChange} sx={{ mb: 2 }} />
          <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
            <Checkbox name="is_customer" checked={formData.is_customer} onChange={handleChange} />
            <Typography variant="body2" fontWeight={500}>
              Mark as Customer (uncheck for Admin)
            </Typography>
          </Box>
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}>
            {editMode ? "Update User" : "Add User"}
          </Button>
        </Box>
      </Modal>
    </Box>
  );
};

export default UserManagement;
