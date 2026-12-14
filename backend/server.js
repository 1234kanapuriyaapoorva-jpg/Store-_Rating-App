
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const db = require("./config/db");

const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const userRoutes = require("./routes/user");
const ownerRoutes = require("./routes/owner");

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// Session middleware must come before routes
app.use(session({
    secret: "store-rating-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        httpOnly: true
    }
}));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/owner", ownerRoutes);

app.get("/", (req, res) => {
    res.send("Store Rating API is running!");
});

app.get("/check", (req, res) => {
    res.send("Correct server.js is running!");
});

app.get("/test-db", (req, res) => {
    db.query("SELECT * FROM roles", (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json(result);
    });
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Store Rating Server running on port ${PORT}`);
});
