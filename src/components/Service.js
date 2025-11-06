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

const ServiceManagement = ({ setToken }) => {
  const [services, setServices] = useState([]);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const [page, setPage] = useState(0); // zero-based for MUI
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalCount, setTotalCount] = useState(0);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    image: null,
    is_popular: false,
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

  // fetch services for the current page & page size
  const fetchServices = useCallback(async () => {
    try {
      // build url with page (DRF page numbers are 1-based)
      const url = `${BASE}/services/?page=${page + 1}&page_size=${rowsPerPage}`;
      const res = await fetch(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!res.ok) {
        // show message or handle 401 etc.
        console.error("Fetch services failed:", res.status);
        showMessage(`Failed to fetch services (${res.status})`, "error");
        // If unauthorized, you may want to clear token + redirect
        return;
      }

      const data = await res.json();

      // Support both paginated DRF response and plain array response
      const serviceList = Array.isArray(data) ? data : data.results || [];
      const count = Array.isArray(data) ? serviceList.length : data.count || serviceList.length;

      setServices(serviceList);
      setTotalCount(count);
      // note: if you want next/prev urls you can store data.next / data.previous here
      console.log("Fetched services:", serviceList, "count:", count);
    } catch (err) {
      console.error("Error fetching services:", err);
      showMessage("Network error while fetching services", "error");
    }
  }, [page, rowsPerPage, token]);

  // initial + whenever page or rowsPerPage or token changes
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // handle form changes
  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : type === "checkbox" ? checked : value,
    }));
  };


  const handleOpen = (service = null) => {
    if (service) {
      setEditMode(true);
      setSelectedService(service);
      setFormData({
        title: service.title,
        description: service.description,
        price: service.price,
        image: null,
        is_popular: service.is_popular,
      });
    } else {
      setEditMode(false);
      setSelectedService(null);
      setFormData({
        title: "",
        description: "",
        price: "",
        image: null,
        is_popular: false,
      });
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    for (let key in formData) {
      if (formData[key] !== null && formData[key] !== "") form.append(key, formData[key]);
    }

    const url = editMode ? `${BASE}/services/${selectedService.id}/` : `${BASE}/services/`;
    const method = editMode ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
          // DO NOT set Content-Type here when sending FormData; browser sets it automatically
        },
        body: form,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        console.error("Save failed:", res.status, errData);
        showMessage(errData.detail || "Save failed", "error");
        return;
      }

      showMessage(editMode ? "Service updated!" : "Service added!", "success");
      handleClose();

      // refetch current page to reflect changes
      fetchServices();
    } catch (err) {
      console.error("Submit error:", err);
      showMessage("Network error while saving", "error");
    }
  };

  
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;

    try {
      const res = await fetch(`${BASE}/services/${id}/`, {
        method: "DELETE",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!res.ok) {
        console.error("Delete failed", res.status);
        showMessage("Failed to delete service", "error");
        return;
      }

      showMessage("Service deleted!", "success");

      // After delete: If last item on last page was deleted, ensure page number is still valid.
      // If current page becomes empty and page > 0, move to previous page.
      // We'll optimistically refetch and adjust if needed.
      const nextFetch = async () => {
        await fetchServices();
        // if after refetch services array is empty but totalCount > 0, adjust page:
        if (services.length === 0 && page > 0) {
          setPage((p) => Math.max(0, p - 1));
        }
      };
      nextFetch();
    } catch (err) {
      console.error("Delete error:", err);
      showMessage("Network error while deleting", "error");
    }
  };

  // pagination handlers (MUI uses zero-based page)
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
                🧾 Service Management
              </Typography>
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleOpen()}
                sx={{ borderRadius: 2, fontWeight: 600, textTransform: "none", boxShadow: 2 }}
              >
                + Add Service
              </Button>
            </Box>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2, overflow: "hidden" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Image</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Title</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Description</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Price</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Popular</TableCell>
                    <TableCell align="center" sx={{ color: "white", fontWeight: 600 }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {services.length > 0 ? (
                    services.map((service, index) => (
                      <TableRow
                        key={service.id}
                        sx={{
                          backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                          "&:hover": { backgroundColor: "#e3f2fd", transition: "0.2s" },
                        }}
                      >
                        <TableCell>
                          <img
                            src={service.image}
                            alt={service.title}
                            width="80"
                            height="60"
                            style={{ objectFit: "cover", borderRadius: "6px", boxShadow: "0 0 4px rgba(0,0,0,0.2)" }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{service.title}</TableCell>
                        <TableCell sx={{ color: "#555" }}>{service.description}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>₹{service.price}</TableCell>
                        <TableCell>{service.is_popular ? "✅ Yes" : "❌ No"}</TableCell>
                        <TableCell align="center">
                          <Button variant="outlined" color="info" size="small" onClick={() => handleOpen(service)} sx={{ textTransform: "none", borderRadius: 2, mr: 1, fontWeight: 500 }}>
                            ✏️ Edit
                          </Button>
                          <Button variant="outlined" color="error" size="small" onClick={() => handleDelete(service.id)} sx={{ textTransform: "none", borderRadius: 2, fontWeight: 500 }}>
                            🗑 Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">No services found.</Typography>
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

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} variant="filled" sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Modal open={open} onClose={handleClose}>
        <Box component="form" onSubmit={handleSubmit} sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 420, bgcolor: "background.paper", boxShadow: 24, p: 4, borderRadius: 3 }}>
          <Typography variant="h6" mb={2} fontWeight={600}>
            {editMode ? "Edit Service" : "Add New Service"}
          </Typography>
          <TextField label="Title" name="title" fullWidth value={formData.title} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Description" name="description" fullWidth multiline rows={3} value={formData.description} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Price" name="price" type="number" fullWidth value={formData.price} onChange={handleChange} sx={{ mb: 2 }} />
          <Typography variant="body2" fontWeight={500}>
            Upload Image
          </Typography>
          <input type="file" name="image" onChange={handleChange} style={{ marginBottom: "10px" }} />
          <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
            <Checkbox name="is_popular" checked={formData.is_popular} onChange={handleChange} />
            <Typography variant="body2" fontWeight={500}>
              Mark as Popular
            </Typography>
          </Box>
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}>
            {editMode ? "Update Service" : "Add Service"}
          </Button>
        </Box>
      </Modal>
    </Box>
  );
};

export default ServiceManagement;
