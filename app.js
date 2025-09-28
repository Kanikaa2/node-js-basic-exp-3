import express from "express";

const app = express();
app.use(express.json());

// --- In-memory seats data ---
let seats = [
  { id: 1, status: "available", lockedBy: null, lockExpiry: null },
  { id: 2, status: "available", lockedBy: null, lockExpiry: null },
  { id: 3, status: "available", lockedBy: null, lockExpiry: null },
  { id: 4, status: "available", lockedBy: null, lockExpiry: null },
];

// Helper: clear expired locks
function clearExpiredLocks() {
  const now = Date.now();
  seats.forEach((seat) => {
    if (seat.status === "locked" && seat.lockExpiry <= now) {
      seat.status = "available";
      seat.lockedBy = null;
      seat.lockExpiry = null;
    }
  });
}

// --- Default Route (Mini Documentation) ---
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to the Ticket Booking System API 🚀",
    endpoints: {
      viewSeats: { method: "GET", path: "/seats" },
      lockSeat: { method: "POST", path: "/seats/lock/:id", body: { user: "string" } },
      confirmBooking: { method: "POST", path: "/seats/confirm/:id", body: { user: "string" } }
    }
  });
});

// --- Get all seats ---
app.get("/seats", (req, res) => {
  clearExpiredLocks();
  res.json({
    success: true,
    message: "Seat list retrieved",
    seats,
  });
});

// --- Lock a seat ---
app.post("/seats/lock/:id", (req, res) => {
  const { user } = req.body;
  const seatId = Number(req.params.id);

  clearExpiredLocks();
  const seat = seats.find((s) => s.id === seatId);

  if (!seat) {
    return res.status(404).json({ success: false, message: "Seat not found" });
  }

  if (seat.status === "booked") {
    return res.status(400).json({ success: false, message: "Seat already booked" });
  }

  if (seat.status === "locked" && seat.lockedBy !== user) {
    return res.status(400).json({ success: false, message: "Seat already locked by another user" });
  }

  seat.status = "locked";
  seat.lockedBy = user;
  seat.lockExpiry = Date.now() + 60 * 1000; // lock for 1 minute

  res.json({
    success: true,
    message: Seat ${seatId} locked for user ${user},
    seat,
  });
});

// --- Confirm a seat booking ---
app.post("/seats/confirm/:id", (req, res) => {
  const { user } = req.body;
  const seatId = Number(req.params.id);

  clearExpiredLocks();
  const seat = seats.find((s) => s.id === seatId);

  if (!seat) {
    return res.status(404).json({ success: false, message: "Seat not found" });
  }

  if (seat.status === "booked") {
    return res.status(400).json({ success: false, message: "Seat already booked" });
  }

  if (seat.status !== "locked" || seat.lockedBy !== user) {
    return res.status(400).json({
      success: false,
      message: "Seat must be locked by the same user before confirming",
    });
  }

  seat.status = "booked";
  seat.lockedBy = null;
  seat.lockExpiry = null;

  res.json({
    success: true,
    message: Seat ${seatId} successfully booked by ${user},
    seat,
  });
});

// --- Start the server ---
app.listen(3000, () => {
  console.log("Ticket Booking API running on port 3000");
});
