
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// User Registration
router.post("/register", (req, res) => {
    const { name, email, address, password } = req.body;

    // Check required fields
    if (!name || !email || !address || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // Validate name length
    if (name.length < 20 || name.length > 60) {
        return res.status(400).json({
            message: "Name must be between 20 and 60 characters"
        });
    }

    // Validate address length
    if (address.length > 400) {
        return res.status(400).json({
            message: "Address cannot exceed 400 characters"
        });
    }

    // Validate password
    const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(password)) {
        return res.status(400).json({
            message: "Password must be 8-16 characters with at least one uppercase letter and one special character"
        });
    }

    const sql = `
        INSERT INTO users (name, email, address, password, role_id)
        VALUES (?, ?, ?, ?, 2)
    `;

    db.query(sql, [name, email, address, password], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }

            return res.status(500).json({
                message: err.message
            });
        }

        res.status(201).json({
            message: "Registration successful",
            user_id: result.insertId
        });
    });
});


// User Login
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    const sql = `
        SELECT u.user_id, u.name, u.email, u.password, u.role_id,
               r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        WHERE u.email = ?
    `;

    db.query(sql, [email], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (result.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result[0];

        if (user.password !== password) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        req.session.user = {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            role_id: user.role_id,
            role_name: user.role_name
        };

        res.json({
            message: "Login successful",
            user: req.session.user
        });
    });
});


// User Logout
router.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout successful"
        });
    });
});


// Check Logged-in User
router.get("/me", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Not logged in"
        });
    }

    res.json({
        user: req.session.user
    });
});

// Update password
router.put("/password", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    const { newPassword } = req.body;
    const userId = req.session.user.user_id;

    if (!newPassword) {
        return res.status(400).json({
            message: "New password is required"
        });
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(newPassword)) {
        return res.status(400).json({
            message: "Password must be 8-16 characters with at least one uppercase letter and one special character"
        });
    }

    const sql = "UPDATE users SET password = ? WHERE user_id = ?";

    db.query(sql, [newPassword, userId], (err) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.json({
            message: "Password updated successfully"
        });
    });
});

module.exports = router;
