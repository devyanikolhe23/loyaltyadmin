import React, { useState, useEffect } from "react";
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
} from "@mui/material";

const ServiceManagement = () => {
  const [services, setServices] = useState([]);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    image: null,
    is_popular: false,
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch("http://192.168.1.13:8000/services/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setServices(data))
      .catch((err) => console.error(err));
  }, [token]);

  // Handle form field change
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
      setFormData({ title: "", description: "", price: "", image: null, is_popular: false });
    }
    setOpen(true);
  };

  
  const handleClose = () => setOpen(false);


  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    for (let key in formData) {
      if (formData[key] !== null) form.append(key, formData[key]);
    }

    const url = editMode
      ? `http://192.168.1.13:8000/services/${selectedService.id}/`
      : `http://192.168.1.13:8000/services/`;

    const method = editMode ? "PATCH" : "POST";

    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: form,
    });

    if (response.ok) {
      alert(editMode ? "Service updated!" : "Service added!");
      handleClose();
      const updatedList = await fetch("http://192.168.1.13:8000/services/", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => res.json());
      setServices(updatedList);
    } else {
      alert("Something went wrong!");
    }
  };

 
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;

    const response = await fetch(`http://192.168.1.13:8000/services/${id}/`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      alert("Service deleted!");
      setServices(services.filter((s) => s.id !== id));
    } else {
      alert("Failed to delete!");
    }
  };

  return (

    <Box sx={{ padding: "80px 20px", marginLeft: "220px" }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Service Management
      </Typography>

      <Button variant="contained" color="primary" onClick={() => handleOpen()}>
        Add New Service
      </Button>

      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Image</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Popular</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell>
                  <img
                    src={service.image}
                    alt={service.title}
                    width="80"
                    height="60"
                    style={{ objectFit: "cover", borderRadius: "4px" }}
                  />
                </TableCell>
                <TableCell>{service.title}</TableCell>
                <TableCell>{service.description}</TableCell>
                <TableCell>₹{service.price}</TableCell>
                <TableCell>{service.is_popular ? "Yes" : "No"}</TableCell>
                <TableCell>
                  <Button
                    variant="outlined"
                    color="info"
                    size="small"
                    onClick={() => handleOpen(service)}
                    sx={{ mr: 1 }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    onClick={() => handleDelete(service.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal for Add/Edit */}
      <Modal open={open} onClose={handleClose}>
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 400,
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
          }}
        >
          <Typography variant="h6" mb={2}>
            {editMode ? "Edit Service" : "Add New Service"}
          </Typography>
          <TextField
            label="Title"
            name="title"
            fullWidth
            value={formData.title}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Description"
            name="description"
            fullWidth
            multiline
            rows={3}
            value={formData.description}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Price"
            name="price"
            type="number"
            fullWidth
            value={formData.price}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <Typography variant="body2">Image</Typography>
          <input type="file" name="image" onChange={handleChange} style={{ marginBottom: "10px" }} />
          <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
            <Checkbox
              name="is_popular"
              checked={formData.is_popular}
              onChange={handleChange}
            />
            <Typography variant="body2">Is Popular</Typography>
          </Box>

          <Button type="submit" variant="contained" color="primary" fullWidth>
            {editMode ? "Update" : "Add"}
          </Button>
        </Box>
      </Modal>
    </Box>
  );
};

export default ServiceManagement;
