
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const { isAuthenticated } = require("../middleware/authMiddleware");

// View and search stores
router.get("/stores", isAuthenticated, (req, res) => {
    const search = req.query.search || "";
    const userId = req.session.user.user_id;

    const sql = `
        SELECT
            s.store_id,
            s.name,
            s.email,
            s.address,
            COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating,
            (
                SELECT rating
                FROM ratings
                WHERE store_id = s.store_id
                AND user_id = ?
            ) AS user_rating
        FROM stores s
        LEFT JOIN ratings r ON s.store_id = r.store_id
        WHERE s.name LIKE ? OR s.address LIKE ?
        GROUP BY s.store_id, s.name, s.email, s.address
        ORDER BY s.name ASC
    `;

    const searchValue = `%${search}%`;

    db.query(
        sql,
        [userId, searchValue, searchValue],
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


// Submit or update a store rating
router.post("/ratings", isAuthenticated, (req, res) => {
    const { store_id, rating } = req.body;
    const user_id = req.session.user.user_id;

    // Validate input
    if (!store_id || rating === undefined || rating === null) {
        return res.status(400).json({
            message: "Store ID and rating are required"
        });
    }

    if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
        return res.status(400).json({
            message: "Rating must be a number between 1 and 5"
        });
    }

    // Check whether store exists
    db.query(
        "SELECT store_id FROM stores WHERE store_id = ?",
        [store_id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    message: "Store not found"
                });
            }

            // Insert new rating or update existing rating
            const sql = `
                INSERT INTO ratings (user_id, store_id, rating)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE rating = VALUES(rating)
            `;

            db.query(sql, [user_id, store_id, Number(rating)], (err) => {
                if (err) {
                    return res.status(500).json({
                        message: err.message
                    });
                }

                res.json({
                    message: "Rating submitted successfully"
                });
            });
        }
    );
});

module.exports = router;



