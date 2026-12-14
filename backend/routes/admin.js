
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const { isAdmin } = require("../middleware/authMiddleware");

// Admin Dashboard Statistics
router.get("/dashboard", isAdmin, (req, res) => {

    const sql = `
        SELECT
            (SELECT COUNT(*) FROM users) AS total_users,
            (SELECT COUNT(*) FROM stores) AS total_stores,
            (SELECT COUNT(*) FROM ratings) AS total_ratings
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.json(result[0]);
    });
});


// Admin: Add a new user or administrator
router.post("/users", isAdmin, (req, res) => {
    const { name, email, address, password, role_id } = req.body;

    // Check required fields
    if (!name || !email || !address || !password || !role_id) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // Allow only Normal User (3) or System Administrator (1)
    if (![1, 2, 3].includes(Number(role_id)))  {
        return res.status(400).json({
            message: "Invalid role"
        });
    }

    // Validate name
    if (name.length < 20 || name.length > 60) {
        return res.status(400).json({
            message: "Name must be between 20 and 60 characters"
        });
    }

    // Validate address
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
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [name, email, address, password, role_id], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            return res.status(500).json({
                message: err.message
            });
        }

        res.status(201).json({
            message: "User created successfully",
            user_id: result.insertId
        });
    });
});


// Admin: Add a new store
router.post("/stores", isAdmin, (req, res) => {
    const { name, email, address, owner_id } = req.body;

    if (!name || !email || !address || !owner_id) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (address.length > 400) {
        return res.status(400).json({
            message: "Address cannot exceed 400 characters"
        });
    }

    // Check whether the selected owner exists and has Store Owner role
    const ownerSql = `
        SELECT user_id FROM users
        WHERE user_id = ? AND role_id = 3
    `;

    db.query(ownerSql, [owner_id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        if (result.length === 0) {
            return res.status(400).json({
                message: "Invalid Store Owner"
            });
        }

        const storeSql = `
            INSERT INTO stores (name, email, address, owner_id)
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            storeSql,
            [name, email, address, owner_id],
            (err, storeResult) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Store email already exists"
                        });
                    }

                    return res.status(500).json({
                        message: err.message
                    });
                }

                res.status(201).json({
                    message: "Store added successfully",
                    store_id: storeResult.insertId
                });
            }
        );
    });
});


// Admin: View all stores with average ratings
router.get("/stores", isAdmin, (req, res) => {
    const search = req.query.search || "";

    const sql = `
        SELECT
            s.store_id,
            s.name,
            s.email,
            s.address,
            COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
        FROM stores s
        LEFT JOIN ratings r ON s.store_id = r.store_id
        WHERE s.name LIKE ?
           OR s.email LIKE ?
           OR s.address LIKE ?
        GROUP BY s.store_id, s.name, s.email, s.address
        ORDER BY s.name ASC
    `;

    const searchValue = `%${search}%`;

    db.query(
        sql,
        [searchValue, searchValue, searchValue],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.json(result);
        }
    );
});


// Admin: View all users and administrators
router.get("/users", isAdmin, (req, res) => {
    const search = req.query.search || "";
    const role = req.query.role || "";

    const sql = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            u.address,
            r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        WHERE (
            u.name LIKE ?
            OR u.email LIKE ?
            OR u.address LIKE ?
        )
        AND (? = '' OR r.role_name = ?)
        ORDER BY u.name ASC
    `;

    const searchValue = `%${search}%`;

    db.query(
        sql,
        [searchValue, searchValue, searchValue, role, role],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.json(result);
        }
    );
});


// Admin: View individual user details
router.get("/users/:id", isAdmin, (req, res) => {
    const userId = req.params.id;

    const sql = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            u.address,
            r.role_name,
            (
                SELECT GROUP_CONCAT(
                    CONCAT(s.name, ': ', COALESCE(ROUND(AVG_RATING.average_rating, 2), 0))
                    SEPARATOR ', '
                )
                FROM stores s
                LEFT JOIN (
                    SELECT store_id, AVG(rating) AS average_rating
                    FROM ratings
                    GROUP BY store_id
                ) AVG_RATING ON s.store_id = AVG_RATING.store_id
                WHERE s.owner_id = u.user_id
            ) AS store_ratings
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        WHERE u.user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(result[0]);
    });
});


module.exports = router;
