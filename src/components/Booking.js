import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Snackbar,
  Alert,
  TablePagination,
  
} from "@mui/material";
import Sidebar from "../components/sidebar";
import Navbar from "../components/navbar";

const BASE = "http://192.168.1.10:8000"; 

const BookingManagement = ({ setToken }) => {
  const [bookings, setBookings] = useState([]);
  const [page, setPage] = useState(0); 
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const token = localStorage.getItem("token");

  const showMessage = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔹 Fetch bookings (GET only)
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${BASE}/bookings/?page=${page + 1}&page_size=${rowsPerPage}`;
      const res = await fetch(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!res.ok) {
        console.error("Failed to fetch bookings:", res.status);
        showMessage(`Failed to fetch bookings (${res.status})`, "error");
        setLoading(false);
        return;
      }

      const data = await res.json();
      const bookingList = Array.isArray(data) ? data : data.results || [];
      const count = Array.isArray(data) ? bookingList.length : data.count || bookingList.length;

      setBookings(bookingList);
      setTotalCount(count);
      setLoading(false);
    } catch (err) {
      console.error("Network error:", err);
      showMessage("Network error while fetching bookings", "error");
      setLoading(false);
    }
  }, [page, rowsPerPage, token]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // pagination handlers
  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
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
                📅 Booking Management
              </Typography>
              
            </Box>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2, overflow: "hidden" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Customer</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Service</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Appointment Date</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Appointment Time</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Vehicle</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Total Price</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Status</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">Loading bookings...</Typography>
                      </TableCell>
                    </TableRow>
                  ) : bookings.length > 0 ? (
                    bookings.map((b, index) => (
                      <TableRow
                        key={b.id}
                        sx={{
                          backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                          "&:hover": { backgroundColor: "#e3f2fd", transition: "0.2s" },
                        }}
                      >
                        <TableCell>{b.customer || b.customer?.user?.username}</TableCell>
                        <TableCell>{b.service_title || b.service?.title}</TableCell>
                        <TableCell>{b.appointment_date}</TableCell>
                        <TableCell>{b.appointment_time}</TableCell>
                        <TableCell>
                          {b.vehicle_make} {b.vehicle_model} ({b.vehicle_year})
                        </TableCell>
                        <TableCell>₹{b.total_price}</TableCell>
                        <TableCell>{b.status}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">No bookings found.</Typography>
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
              sx={{
                borderTop: "1px solid #ddd",
                backgroundColor: "#fff",
                borderRadius: "0 0 12px 12px",
              }}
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
    </Box>
  );
};

export default BookingManagement;
