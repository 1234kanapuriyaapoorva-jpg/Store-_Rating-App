
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const { isStoreOwner } = require("../middleware/authMiddleware");

// View store ratings and users who submitted them
router.get("/ratings", isStoreOwner, (req, res) => {
    const ownerId = req.session.user.user_id;

    const sql = `
        SELECT
            s.store_id,
            s.name AS store_name,
            COALESCE((
                SELECT ROUND(AVG(r.rating), 2)
                FROM ratings r
                WHERE r.store_id = s.store_id
            ), 0) AS average_rating,
            u.name AS user_name,
            u.email AS user_email,
            r.rating,
            r.updated_at
        FROM stores s
        LEFT JOIN ratings r ON s.store_id = r.store_id
        LEFT JOIN users u ON r.user_id = u.user_id
        WHERE s.owner_id = ?
        ORDER BY s.name ASC, r.updated_at DESC
    `;

    db.query(sql, [ownerId], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.json(result);
    });
});

module.exports = router;
