const express = require("express");
const pool = require("./db");

const router = express.Router();

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    const jwt = require("jsonwebtoken");

    jwt.verify(
        token,
        process.env.JWT_SECRET,
        (err, user) => {
            if (err) {
                return res.status(403).json({
                    message: "Invalid or expired token"
                });
            }

            req.user = user;
            next();
        }
    );
};


router.get("/", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM budgets
             WHERE user_id = $1
             ORDER BY year DESC, month DESC, category ASC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Error fetching budgets:", error);

        res.status(500).json({
            message: "Failed to fetch budgets"
        });
    }
});


router.post("/", authenticateToken, async (req, res) => {
    try {
        const {
            category,
            amount,
            month,
            year
        } = req.body;

        if (!category || !amount || !month || !year) {
            return res.status(400).json({
                message: "All budget fields are required"
            });
        }

        const existingBudget = await pool.query(
            `SELECT *
             FROM budgets
             WHERE user_id = $1
             AND category = $2
             AND month = $3
             AND year = $4`,
            [
                req.user.id,
                category,
                month,
                year
            ]
        );

        if (existingBudget.rows.length > 0) {
            return res.status(400).json({
                message: "Budget already exists for this category and month"
            });
        }

        const result = await pool.query(
            `INSERT INTO budgets
             (user_id, category, amount, month, year)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                req.user.id,
                category,
                amount,
                month,
                year
            ]
        );

        res.status(201).json({
            message: "Budget created successfully",
            budget: result.rows[0]
        });

    } catch (error) {
        console.error("Error creating budget:", error);

        res.status(500).json({
            message: "Failed to create budget"
        });
    }
});


router.put("/:id", authenticateToken, async (req, res) => {
    try {
        const {
            category,
            amount,
            month,
            year
        } = req.body;

        const result = await pool.query(
            `UPDATE budgets
             SET category = $1,
                 amount = $2,
                 month = $3,
                 year = $4
             WHERE id = $5
             AND user_id = $6
             RETURNING *`,
            [
                category,
                amount,
                month,
                year,
                req.params.id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.json({
            message: "Budget updated successfully",
            budget: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating budget:", error);

        res.status(500).json({
            message: "Failed to update budget"
        });
    }
});


router.delete("/:id", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM budgets
             WHERE id = $1
             AND user_id = $2
             RETURNING *`,
            [
                req.params.id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.json({
            message: "Budget deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting budget:", error);

        res.status(500).json({
            message: "Failed to delete budget"
        });
    }
});


module.exports = router;