const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const pool = require("./db");
const authRoutes = require("./auth");
const budgetRoutes = require("./budget");

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || true }));
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/budgets", budgetRoutes);

const JWT_SECRET = process.env.JWT_SECRET;

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
}

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "SmartFinance backend is running"
    });
});

// GET user's transactions
app.get("/transactions", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM transactions
             WHERE user_id = $1
             ORDER BY transaction_date DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            message: "Failed to fetch transactions",
            error: error.message
        });
    }
});

// ADD transaction for logged-in user
app.post("/transactions", authenticateToken, async (req, res) => {
    try {
        const {
            amount,
            type,
            description,
            category,
            transaction_date
        } = req.body;

        const result = await pool.query(
            `INSERT INTO transactions
            (amount, type, description, category, transaction_date, user_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                amount,
                type,
                description,
                category,
                transaction_date,
                req.user.id
            ]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            message: "Failed to add transaction",
            error: error.message
        });
    }
});

// UPDATE user's transaction
app.put("/transactions/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            amount,
            type,
            description,
            category,
            transaction_date
        } = req.body;

        const result = await pool.query(
            `UPDATE transactions
             SET amount = $1,
                 type = $2,
                 description = $3,
                 category = $4,
                 transaction_date = $5
             WHERE id = $6 AND user_id = $7
             RETURNING *`,
            [
                amount,
                type,
                description,
                category,
                transaction_date,
                id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.json({
            message: "Transaction updated successfully",
            transaction: result.rows[0]
        });

    } catch (error) {
        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            message: "Failed to update transaction",
            error: error.message
        });
    }
});

// DELETE user's transaction
app.delete("/transactions/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM transactions
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.json({
            message: "Transaction deleted successfully",
            transaction: result.rows[0]
        });

    } catch (error) {
        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            message: "Failed to delete transaction",
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(
        `SmartFinance backend running on http://localhost:${PORT}`
    );
});