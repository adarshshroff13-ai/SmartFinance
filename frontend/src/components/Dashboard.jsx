import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

function Dashboard() {
    const [transactions, setTransactions] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [budgetLoading, setBudgetLoading] = useState(true);

    const [amount, setAmount] = useState("");
    const [type, setType] = useState("expense");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [transactionDate, setTransactionDate] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterCategory, setFilterCategory] = useState("all");

    const [dateFilter, setDateFilter] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [budgetCategory, setBudgetCategory] = useState("");
    const [budgetAmount, setBudgetAmount] = useState("");
    const [budgetMonth, setBudgetMonth] = useState(
        new Date().getMonth() + 1
    );
    const [budgetYear, setBudgetYear] = useState(
        new Date().getFullYear()
    );
    const [editingBudgetId, setEditingBudgetId] = useState(null);

    const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
    ];

    const getToken = () => localStorage.getItem("token");

    const logoutUser = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.reload();
    };

    const fetchTransactions = async () => {
        try {
            const token = getToken();

            if (!token) {
                setLoading(false);
                return;
            }

            const response = await fetch(
                "http://localhost:5000/transactions",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 401 || response.status === 403) {
                logoutUser();
                return;
            }

            if (!response.ok) {
                throw new Error("Failed to fetch transactions");
            }

            const data = await response.json();
            setTransactions(data);
        } catch (error) {
            console.error("Error fetching transactions:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchBudgets = async () => {
        try {
            const token = getToken();

            if (!token) {
                setBudgetLoading(false);
                return;
            }

            const response = await fetch(
                "http://localhost:5000/budgets",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 401 || response.status === 403) {
                setBudgetLoading(false);
                return;
            }

            if (!response.ok) {
                throw new Error("Failed to fetch budgets");
            }

            const data = await response.json();
            setBudgets(data);
        } catch (error) {
            console.error("Error fetching budgets:", error);
        } finally {
            setBudgetLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
        fetchBudgets();
    }, []);

    const resetForm = () => {
        setAmount("");
        setType("expense");
        setDescription("");
        setCategory("");
        setTransactionDate("");
        setEditingId(null);
    };

    const resetBudgetForm = () => {
        setBudgetCategory("");
        setBudgetAmount("");
        setBudgetMonth(new Date().getMonth() + 1);
        setBudgetYear(new Date().getFullYear());
        setEditingBudgetId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = getToken();

        if (!token) {
            alert("Please login first.");
            return;
        }

        if (!amount || !description || !category) {
            alert("Please fill all required fields.");
            return;
        }

        try {
            const url = editingId
                ? `http://localhost:5000/transactions/${editingId}`
                : "http://localhost:5000/transactions";

            const method = editingId ? "PUT" : "POST";

            const body = {
                amount: Number(amount),
                type,
                description,
                category,
                transaction_date:
                    transactionDate || new Date().toISOString()
            };

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            if (response.status === 401 || response.status === 403) {
                alert("Session expired. Please login again.");
                logoutUser();
                return;
            }

            if (!response.ok) {
                const errorData = await response
                    .json()
                    .catch(() => ({}));

                throw new Error(
                    errorData.message || "Failed to save transaction"
                );
            }

            await fetchTransactions();

            const wasEditing = editingId !== null;

            resetForm();

            alert(
                wasEditing
                    ? "Transaction updated successfully!"
                    : "Transaction added successfully!"
            );
        } catch (error) {
            console.error("Error saving transaction:", error);
            alert(error.message);
        }
    };

    const handleEdit = (transaction) => {
        setEditingId(transaction.id);
        setAmount(transaction.amount);
        setType(transaction.type);
        setDescription(transaction.description || "");
        setCategory(transaction.category || "");

        if (transaction.transaction_date) {
            setTransactionDate(
                new Date(transaction.transaction_date)
                    .toISOString()
                    .slice(0, 16)
            );
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (id) => {
        const token = getToken();

        if (!token) {
            alert("Please login first.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/transactions/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 401 || response.status === 403) {
                alert("Session expired. Please login again.");
                logoutUser();
                return;
            }

            if (!response.ok) {
                const errorData = await response
                    .json()
                    .catch(() => ({}));

                throw new Error(
                    errorData.message || "Failed to delete transaction"
                );
            }

            await fetchTransactions();

            alert("Transaction deleted successfully!");
        } catch (error) {
            console.error("Error deleting transaction:", error);
            alert(error.message);
        }
    };

    const handleBudgetSubmit = async (e) => {
        e.preventDefault();

        const token = getToken();

        if (!token) {
            alert("Please login first.");
            return;
        }

        if (
            !budgetCategory ||
            !budgetAmount ||
            !budgetMonth ||
            !budgetYear
        ) {
            alert("Please fill all budget fields.");
            return;
        }

        try {
            const url = editingBudgetId
                ? `http://localhost:5000/budgets/${editingBudgetId}`
                : "http://localhost:5000/budgets";

            const method = editingBudgetId ? "PUT" : "POST";

            const body = {
                category: budgetCategory,
                amount: Number(budgetAmount),
                month: Number(budgetMonth),
                year: Number(budgetYear)
            };

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            if (response.status === 401 || response.status === 403) {
                alert("Session expired. Please login again.");
                logoutUser();
                return;
            }

            const data = await response
                .json()
                .catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to save budget"
                );
            }

            await fetchBudgets();

            const wasEditing = editingBudgetId !== null;

            resetBudgetForm();

            alert(
                wasEditing
                    ? "Budget updated successfully!"
                    : "Budget created successfully!"
            );
        } catch (error) {
            console.error("Error saving budget:", error);
            alert(error.message);
        }
    };

    const handleBudgetEdit = (budget) => {
        setEditingBudgetId(budget.id);
        setBudgetCategory(budget.category);
        setBudgetAmount(budget.amount);
        setBudgetMonth(budget.month);
        setBudgetYear(budget.year);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleBudgetDelete = async (id) => {
        const token = getToken();

        if (!token) {
            alert("Please login first.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this budget?"
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/budgets/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 401 || response.status === 403) {
                alert("Session expired. Please login again.");
                logoutUser();
                return;
            }

            if (!response.ok) {
                const errorData = await response
                    .json()
                    .catch(() => ({}));

                throw new Error(
                    errorData.message || "Failed to delete budget"
                );
            }

            await fetchBudgets();

            alert("Budget deleted successfully!");
        } catch (error) {
            console.error("Error deleting budget:", error);
            alert(error.message);
        }
    };

    const totalIncome = transactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpenses = transactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const balance = totalIncome - totalExpenses;

    const categories = [
        ...new Set(
            transactions
                .map((t) => t.category)
                .filter(Boolean)
        )
    ];

    const filteredTransactions = transactions.filter((transaction) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            (transaction.description || "")
                .toLowerCase()
                .includes(searchText) ||
            (transaction.category || "")
                .toLowerCase()
                .includes(searchText);

        const matchesType =
            filterType === "all" ||
            transaction.type === filterType;

        const matchesCategory =
            filterCategory === "all" ||
            transaction.category === filterCategory;

        let matchesDate = true;

        if (transaction.transaction_date) {
            const transactionDateObject = new Date(
                transaction.transaction_date
            );

            const today = new Date();

            if (dateFilter === "last7days") {
                const sevenDaysAgo = new Date();

                sevenDaysAgo.setDate(
                    today.getDate() - 7
                );

                matchesDate =
                    transactionDateObject >= sevenDaysAgo;
            }

            if (dateFilter === "thismonth") {
                matchesDate =
                    transactionDateObject.getMonth() ===
                        today.getMonth() &&
                    transactionDateObject.getFullYear() ===
                        today.getFullYear();
            }

            if (dateFilter === "custom") {
                const transactionDateOnly =
                    transactionDateObject
                        .toISOString()
                        .slice(0, 10);

                if (startDate) {
                    matchesDate =
                        matchesDate &&
                        transactionDateOnly >= startDate;
                }

                if (endDate) {
                    matchesDate =
                        matchesDate &&
                        transactionDateOnly <= endDate;
                }
            }
        } else if (dateFilter !== "all") {
            matchesDate = false;
        }

        return (
            matchesSearch &&
            matchesType &&
            matchesCategory &&
            matchesDate
        );
    });

    const exportTransactionsToCSV = () => {
        if (filteredTransactions.length === 0) {
            alert("No transactions available to export.");
            return;
        }

        const headers = [
            "ID",
            "Amount",
            "Type",
            "Description",
            "Category",
            "Date"
        ];

        const rows = filteredTransactions.map((transaction) => [
            transaction.id,
            transaction.amount,
            transaction.type,
            `"${(transaction.description || "").replace(
                /"/g,
                '""'
            )}"`,
            `"${(transaction.category || "").replace(
                /"/g,
                '""'
            )}"`,
            transaction.transaction_date
                ? new Date(
                      transaction.transaction_date
                  ).toLocaleDateString("en-IN")
                : "-"
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map((row) => row.join(","))
        ].join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "SmartFinance_Transactions.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    const expenseByCategory = categories
        .map((cat) => ({
            name: cat,
            value: transactions
                .filter(
                    (t) =>
                        t.category === cat &&
                        t.type === "expense"
                )
                .reduce(
                    (sum, t) => sum + Number(t.amount),
                    0
                )
        }))
        .filter((item) => item.value > 0);

    const incomeExpenseData = [
        {
            name: "Income",
            amount: totalIncome
        },
        {
            name: "Expenses",
            amount: totalExpenses
        }
    ];

    const sixMonthData = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
        const date = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
        );

        const year = date.getFullYear();
        const month = date.getMonth();

        let income = 0;
        let expenses = 0;

        transactions.forEach((transaction) => {
            if (!transaction.transaction_date) {
                return;
            }

            const transactionDateObject = new Date(
                transaction.transaction_date
            );

            if (
                transactionDateObject.getFullYear() === year &&
                transactionDateObject.getMonth() === month
            ) {
                if (transaction.type === "income") {
                    income += Number(transaction.amount);
                } else {
                    expenses += Number(transaction.amount);
                }
            }
        });

        sixMonthData.push({
            month: monthNames[month],
            income,
            expenses
        });
    }

    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const currentMonthTransactions =
        transactions.filter((transaction) => {
            if (!transaction.transaction_date) {
                return false;
            }

            const date = new Date(
                transaction.transaction_date
            );

            return (
                date.getMonth() === currentMonth &&
                date.getFullYear() === currentYear
            );
        });

    const currentMonthIncome = currentMonthTransactions
        .filter((t) => t.type === "income")
        .reduce(
            (sum, t) => sum + Number(t.amount),
            0
        );

    const currentMonthExpenses = currentMonthTransactions
        .filter((t) => t.type === "expense")
        .reduce(
            (sum, t) => sum + Number(t.amount),
            0
        );

    const currentMonthBalance =
        currentMonthIncome - currentMonthExpenses;

    const expenseTransactions = transactions.filter(
        (t) => t.type === "expense"
    );

    let highestExpense = null;

    if (expenseTransactions.length > 0) {
        highestExpense = expenseTransactions.reduce(
            (highest, current) =>
                Number(current.amount) >
                Number(highest.amount)
                    ? current
                    : highest
        );
    }

    const currentMonthBudgets = budgets.filter(
        (budget) =>
            Number(budget.month) === currentMonth + 1 &&
            Number(budget.year) === currentYear
    );

    const getBudgetSpent = (budget) => {
        return transactions
            .filter((transaction) => {
                if (transaction.type !== "expense") {
                    return false;
                }

                if (
                    transaction.category?.toLowerCase() !==
                    budget.category?.toLowerCase()
                ) {
                    return false;
                }

                if (!transaction.transaction_date) {
                    return false;
                }

                const date = new Date(
                    transaction.transaction_date
                );

                return (
                    date.getMonth() ===
                        Number(budget.month) - 1 &&
                    date.getFullYear() ===
                        Number(budget.year)
                );
            })
            .reduce(
                (sum, transaction) =>
                    sum + Number(transaction.amount),
                0
            );
    };

    const getBudgetPercentage = (
        spent,
        budgetAmount
    ) => {
        if (Number(budgetAmount) <= 0) {
            return 0;
        }

        return (
            (spent / Number(budgetAmount)) *
            100
        );
    };

    const budgetAlerts = currentMonthBudgets
        .map((budget) => {
            const spent = getBudgetSpent(budget);
            const limit = Number(budget.amount);

            const percentage =
                limit > 0
                    ? (spent / limit) * 100
                    : 0;

            return {
                ...budget,
                spent,
                percentage,
                remaining: limit - spent
            };
        })
        .filter(
            (budget) => budget.percentage >= 80
        );

    const styles = {
        page: {
            minHeight: "100vh",
            background:
                "linear-gradient(135deg, #0f172a, #111827, #020617)",
            color: "#f8fafc",
            padding: "40px",
            fontFamily:
                "Arial, Helvetica, sans-serif"
        },

        container: {
            maxWidth: "1400px",
            margin: "0 auto"
        },

        header: {
            marginBottom: "30px"
        },

        title: {
            fontSize: "38px",
            fontWeight: "800",
            marginBottom: "8px"
        },

        subtitle: {
            color: "#94a3b8",
            fontSize: "17px"
        },

        formCard: {
            background:
                "rgba(30, 41, 59, 0.95)",
            borderRadius: "16px",
            padding: "25px",
            marginBottom: "30px",
            border: "1px solid #334155",
            boxShadow:
                "0 10px 30px rgba(0,0,0,0.25)"
        },

        formTitle: {
            fontSize: "22px",
            marginBottom: "20px",
            fontWeight: "700"
        },

        formGrid: {
            display: "grid",
            gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "15px"
        },

        input: {
            width: "100%",
            boxSizing: "border-box",
            padding: "12px 14px",
            borderRadius: "8px",
            border: "1px solid #475569",
            background: "#0f172a",
            color: "#fff",
            outline: "none"
        },

        button: {
            padding: "12px 18px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "700"
        },

        primaryButton: {
            background: "#2563eb",
            color: "#fff"
        },

        cancelButton: {
            background: "#475569",
            color: "#fff"
        },

        statsGrid: {
            display: "grid",
            gridTemplateColumns:
                "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            marginBottom: "30px"
        },

        statCard: {
            background:
                "linear-gradient(145deg, #1e293b, #0f172a)",
            padding: "25px",
            borderRadius: "16px",
            border: "1px solid #334155",
            boxShadow:
                "0 10px 25px rgba(0,0,0,0.2)"
        },

        statTitle: {
            color: "#94a3b8",
            fontSize: "15px",
            marginBottom: "10px"
        },

        statValue: {
            fontSize: "30px",
            fontWeight: "800"
        },

        sectionGrid: {
            display: "grid",
            gridTemplateColumns:
                "repeat(auto-fit, minmax(350px, 1fr))",
            gap: "20px",
            marginBottom: "30px"
        },

        chartCard: {
            background: "#1e293b",
            borderRadius: "16px",
            padding: "25px",
            border: "1px solid #334155"
        },

        chartTitle: {
            fontSize: "20px",
            fontWeight: "700",
            marginBottom: "20px"
        },

        analysisCard: {
            background: "#1e293b",
            borderRadius: "16px",
            padding: "25px",
            border: "1px solid #334155",
            marginBottom: "30px"
        },

        insightCard: {
            background: "#0f172a",
            borderRadius: "12px",
            padding: "18px",
            border: "1px solid #334155"
        },

        insightTitle: {
            fontSize: "17px",
            fontWeight: "700",
            marginBottom: "8px"
        },

        insightText: {
            color: "#cbd5e1",
            lineHeight: "1.6"
        },

        tableCard: {
            background: "#1e293b",
            borderRadius: "16px",
            padding: "25px",
            border: "1px solid #334155",
            overflowX: "auto"
        },

        filterGrid: {
            display: "grid",
            gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
            marginBottom: "20px"
        },

        table: {
            width: "100%",
            borderCollapse: "collapse"
        },

        th: {
            textAlign: "left",
            padding: "14px",
            borderBottom: "1px solid #475569",
            color: "#94a3b8",
            fontSize: "14px"
        },

        td: {
            padding: "14px",
            borderBottom: "1px solid #334155"
        },

        income: {
            color: "#22c55e",
            fontWeight: "700"
        },

        expense: {
            color: "#ef4444",
            fontWeight: "700"
        },

        editButton: {
            background: "#2563eb",
            color: "#fff",
            padding: "7px 12px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            marginRight: "6px"
        },

        deleteButton: {
            background: "#dc2626",
            color: "#fff",
            padding: "7px 12px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
        },

        empty: {
            textAlign: "center",
            padding: "30px",
            color: "#94a3b8"
        },

        budgetCard: {
            background: "#0f172a",
            border: "1px solid #334155",
            borderRadius: "14px",
            padding: "20px",
            marginBottom: "15px"
        },

        progressBackground: {
            width: "100%",
            height: "12px",
            background: "#334155",
            borderRadius: "10px",
            overflow: "hidden",
            marginTop: "12px",
            marginBottom: "12px"
        },

        progressBar: {
            height: "100%",
            borderRadius: "10px",
            transition: "width 0.4s ease"
        },

        budgetTop: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap"
        },

        budgetCategory: {
            fontSize: "19px",
            fontWeight: "700"
        },

        budgetAmount: {
            color: "#cbd5e1"
        },

        budgetActions: {
            marginTop: "12px"
        },

        warning: {
            color: "#f59e0b",
            fontWeight: "700"
        },

        danger: {
            color: "#ef4444",
            fontWeight: "700"
        },

        success: {
            color: "#22c55e",
            fontWeight: "700"
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                <div style={styles.header}>
                    <div style={styles.title}>
                        SmartFinance
                    </div>

                    <div style={styles.subtitle}>
                        Personal Finance Dashboard
                    </div>
                </div>

                {/* ADD / EDIT TRANSACTION */}

                <div style={styles.formCard}>
                    <div style={styles.formTitle}>
                        {editingId
                            ? "Edit Transaction"
                            : "Add Transaction"}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>

                            <input
                                style={styles.input}
                                type="number"
                                step="0.01"
                                placeholder="Amount"
                                value={amount}
                                onChange={(e) =>
                                    setAmount(e.target.value)
                                }
                                required
                            />

                            <select
                                style={styles.input}
                                value={type}
                                onChange={(e) =>
                                    setType(e.target.value)
                                }
                            >
                                <option value="expense">
                                    Expense
                                </option>

                                <option value="income">
                                    Income
                                </option>
                            </select>

                            <input
                                style={styles.input}
                                type="text"
                                placeholder="Description"
                                value={description}
                                onChange={(e) =>
                                    setDescription(
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <input
                                style={styles.input}
                                type="text"
                                placeholder="Category"
                                value={category}
                                onChange={(e) =>
                                    setCategory(
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <input
                                style={styles.input}
                                type="datetime-local"
                                value={transactionDate}
                                onChange={(e) =>
                                    setTransactionDate(
                                        e.target.value
                                    )
                                }
                            />

                            <button
                                type="submit"
                                style={{
                                    ...styles.button,
                                    ...styles.primaryButton
                                }}
                            >
                                {editingId
                                    ? "Update Transaction"
                                    : "+ Add Transaction"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    style={{
                                        ...styles.button,
                                        ...styles.cancelButton
                                    }}
                                >
                                    Cancel
                                </button>
                            )}

                        </div>
                    </form>
                </div>

                {/* SUMMARY CARDS */}

                <div style={styles.statsGrid}>

                    <div style={styles.statCard}>
                        <div style={styles.statTitle}>
                            Total Income
                        </div>

                        <div
                            style={{
                                ...styles.statValue,
                                color: "#22c55e"
                            }}
                        >
                            ₹{totalIncome.toFixed(2)}
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statTitle}>
                            Total Expenses
                        </div>

                        <div
                            style={{
                                ...styles.statValue,
                                color: "#ef4444"
                            }}
                        >
                            ₹{totalExpenses.toFixed(2)}
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statTitle}>
                            Balance
                        </div>

                        <div
                            style={{
                                ...styles.statValue,
                                color:
                                    balance >= 0
                                        ? "#22c55e"
                                        : "#ef4444"
                            }}
                        >
                            ₹{balance.toFixed(2)}
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statTitle}>
                            Total Transactions
                        </div>

                        <div style={styles.statValue}>
                            {transactions.length}
                        </div>
                    </div>

                </div>

                {/* BUDGET ALERTS */}

                {budgetAlerts.length > 0 && (
                    <div
                        style={{
                            ...styles.insightCard,
                            marginBottom: "20px",
                            border: "1px solid #f59e0b",
                            background: "#1c1917"
                        }}
                    >
                        <div
                            style={{
                                ...styles.insightTitle,
                                color: "#f59e0b",
                                fontSize: "20px"
                            }}
                        >
                            ⚠️ Budget Alerts
                        </div>

                        {budgetAlerts.map((budget) => (
                            <div
                                key={budget.id}
                                style={{
                                    marginTop: "12px",
                                    padding: "12px",
                                    borderRadius: "8px",
                                    background:
                                        budget.percentage >= 100
                                            ? "#450a0a"
                                            : "#451a03",
                                    color:
                                        budget.percentage >= 100
                                            ? "#fca5a5"
                                            : "#fcd34d",
                                    fontWeight: "700"
                                }}
                            >
                                {budget.percentage >= 100
                                    ? `🔴 ${budget.category} budget exceeded by ₹${Math.abs(
                                          budget.remaining
                                      ).toFixed(2)}`
                                    : `⚠️ ${budget.category} budget is ${budget.percentage.toFixed(
                                          1
                                      )}% used`}
                            </div>
                        ))}
                    </div>
                )}

                {/* BUDGET MANAGEMENT */}

                <div style={styles.analysisCard}>

                    <div style={styles.chartTitle}>
                        🎯 Budget Management
                    </div>

                    <form onSubmit={handleBudgetSubmit}>
                        <div style={styles.formGrid}>

                            <input
                                style={styles.input}
                                type="text"
                                placeholder="Budget Category e.g. Food"
                                value={budgetCategory}
                                onChange={(e) =>
                                    setBudgetCategory(
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <input
                                style={styles.input}
                                type="number"
                                step="0.01"
                                placeholder="Budget Amount"
                                value={budgetAmount}
                                onChange={(e) =>
                                    setBudgetAmount(
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <select
                                style={styles.input}
                                value={budgetMonth}
                                onChange={(e) =>
                                    setBudgetMonth(
                                        e.target.value
                                    )
                                }
                            >
                                {monthNames.map(
                                    (month, index) => (
                                        <option
                                            key={month}
                                            value={index + 1}
                                        >
                                            {month}
                                        </option>
                                    )
                                )}
                            </select>

                            <input
                                style={styles.input}
                                type="number"
                                value={budgetYear}
                                onChange={(e) =>
                                    setBudgetYear(
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <button
                                type="submit"
                                style={{
                                    ...styles.button,
                                    ...styles.primaryButton
                                }}
                            >
                                {editingBudgetId
                                    ? "Update Budget"
                                    : "+ Add Budget"}
                            </button>

                            {editingBudgetId && (
                                <button
                                    type="button"
                                    onClick={
                                        resetBudgetForm
                                    }
                                    style={{
                                        ...styles.button,
                                        ...styles.cancelButton
                                    }}
                                >
                                    Cancel
                                </button>
                            )}

                        </div>
                    </form>

                    <br />

                    <div style={styles.chartTitle}>
                        Current Month Budgets
                    </div>

                    {budgetLoading ? (
                        <div style={styles.empty}>
                            Loading budgets...
                        </div>
                    ) : currentMonthBudgets.length === 0 ? (
                        <div style={styles.empty}>
                            No budgets created for this month.
                        </div>
                    ) : (
                        currentMonthBudgets.map((budget) => {
                            const spent =
                                getBudgetSpent(budget);

                            const budgetAmountNumber =
                                Number(budget.amount);

                            const remaining =
                                budgetAmountNumber - spent;

                            const percentage =
                                getBudgetPercentage(
                                    spent,
                                    budgetAmountNumber
                                );

                            const progress =
                                Math.min(
                                    percentage,
                                    100
                                );

                            let statusStyle =
                                styles.success;

                            let statusText =
                                "Within Budget";

                            if (percentage >= 100) {
                                statusStyle =
                                    styles.danger;
                                statusText =
                                    "🔴 Over Budget";
                            } else if (
                                percentage >= 80
                            ) {
                                statusStyle =
                                    styles.warning;
                                statusText =
                                    "⚠️ Almost Reached";
                            }

                            return (
                                <div
                                    key={budget.id}
                                    style={
                                        styles.budgetCard
                                    }
                                >
                                    <div
                                        style={
                                            styles.budgetTop
                                        }
                                    >
                                        <div
                                            style={
                                                styles.budgetCategory
                                            }
                                        >
                                            {
                                                budget.category
                                            }
                                        </div>

                                        <div
                                            style={
                                                styles.budgetAmount
                                            }
                                        >
                                            ₹
                                            {spent.toFixed(
                                                2
                                            )}{" "}
                                            / ₹
                                            {budgetAmountNumber.toFixed(
                                                2
                                            )}
                                        </div>
                                    </div>

                                    <div
                                        style={
                                            styles.progressBackground
                                        }
                                    >
                                        <div
                                            style={{
                                                ...styles.progressBar,
                                                width: `${progress}%`,
                                                background:
                                                    percentage >=
                                                    100
                                                        ? "#ef4444"
                                                        : percentage >=
                                                          80
                                                            ? "#f59e0b"
                                                            : "#22c55e"
                                            }}
                                        />
                                    </div>

                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent:
                                                "space-between",
                                            flexWrap: "wrap",
                                            gap: "10px"
                                        }}
                                    >
                                        <span
                                            style={
                                                statusStyle
                                            }
                                        >
                                            {statusText}
                                        </span>

                                        <span>
                                            {percentage.toFixed(
                                                1
                                            )}
                                            % used
                                        </span>
                                    </div>

                                    <div
                                        style={{
                                            marginTop:
                                                "10px",
                                            color:
                                                remaining >=
                                                0
                                                    ? "#cbd5e1"
                                                    : "#ef4444"
                                        }}
                                    >
                                        {remaining >= 0
                                            ? `Remaining: ₹${remaining.toFixed(
                                                  2
                                              )}`
                                            : `Exceeded by: ₹${Math.abs(
                                                  remaining
                                              ).toFixed(
                                                  2
                                              )}`}
                                    </div>

                                    <div
                                        style={
                                            styles.budgetActions
                                        }
                                    >
                                        <button
                                            style={
                                                styles.editButton
                                            }
                                            onClick={() =>
                                                handleBudgetEdit(
                                                    budget
                                                )
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            style={
                                                styles.deleteButton
                                            }
                                            onClick={() =>
                                                handleBudgetDelete(
                                                    budget.id
                                                )
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* PIE + BAR CHART */}

                <div style={styles.sectionGrid}>

                    <div style={styles.chartCard}>

                        <div style={styles.chartTitle}>
                            Expenses by Category
                        </div>

                        {expenseByCategory.length > 0 ? (
                            <ResponsiveContainer
                                width="100%"
                                height={300}
                            >
                                <PieChart>
                                    <Pie
                                        data={
                                            expenseByCategory
                                        }
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label
                                    >
                                        {expenseByCategory.map(
                                            (_, index) => (
                                                <Cell
                                                    key={index}
                                                />
                                            )
                                        )}
                                    </Pie>

                                    <Tooltip
                                        formatter={(value) =>
                                            `₹${Number(
                                                value
                                            ).toFixed(2)}`
                                        }
                                    />

                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={styles.empty}>
                                No expense data available
                            </div>
                        )}
                    </div>

                    <div style={styles.chartCard}>

                        <div style={styles.chartTitle}>
                            Income vs Expenses
                        </div>

                        <ResponsiveContainer
                            width="100%"
                            height={300}
                        >
                            <BarChart
                                data={
                                    incomeExpenseData
                                }
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                />

                                <XAxis
                                    dataKey="name"
                                />

                                <YAxis />

                                <Tooltip
                                    formatter={(value) =>
                                        `₹${Number(
                                            value
                                        ).toFixed(2)}`
                                    }
                                />

                                <Bar
                                    dataKey="amount"
                                    fill="#3b82f6"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* SIX MONTH TREND */}

                <div style={styles.chartCard}>

                    <div style={styles.chartTitle}>
                        Six Month Financial Trend
                    </div>

                    <ResponsiveContainer
                        width="100%"
                        height={350}
                    >
                        <LineChart
                            data={sixMonthData}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                dataKey="month"
                            />

                            <YAxis />

                            <Tooltip
                                formatter={(value) =>
                                    `₹${Number(
                                        value
                                    ).toFixed(2)}`
                                }
                            />

                            <Legend />

                            <Line
                                type="monotone"
                                dataKey="income"
                                stroke="#22c55e"
                                strokeWidth={3}
                            />

                            <Line
                                type="monotone"
                                dataKey="expenses"
                                stroke="#ef4444"
                                strokeWidth={3}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <br />

                {/* CURRENT MONTH ANALYSIS */}

                <div style={styles.analysisCard}>

                    <div style={styles.chartTitle}>
                        Current Month Analysis
                    </div>

                    <div style={styles.statsGrid}>

                        <div style={styles.insightCard}>
                            <div
                                style={
                                    styles.insightTitle
                                }
                            >
                                Monthly Income
                            </div>

                            <div
                                style={
                                    styles.income
                                }
                            >
                                ₹
                                {currentMonthIncome.toFixed(
                                    2
                                )}
                            </div>
                        </div>

                        <div style={styles.insightCard}>
                            <div
                                style={
                                    styles.insightTitle
                                }
                            >
                                Monthly Expenses
                            </div>

                            <div
                                style={
                                    styles.expense
                                }
                            >
                                ₹
                                {currentMonthExpenses.toFixed(
                                    2
                                )}
                            </div>
                        </div>

                        <div style={styles.insightCard}>
                            <div
                                style={
                                    styles.insightTitle
                                }
                            >
                                Monthly Balance
                            </div>

                            <div
                                style={{
                                    color:
                                        currentMonthBalance >=
                                        0
                                            ? "#22c55e"
                                            : "#ef4444",
                                    fontWeight:
                                        "700"
                                }}
                            >
                                ₹
                                {currentMonthBalance.toFixed(
                                    2
                                )}
                            </div>
                        </div>
                    </div>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(auto-fit, minmax(250px, 1fr))",
                            gap: "15px"
                        }}
                    >
                        <div
                            style={
                                styles.insightCard
                            }
                        >
                            <div
                                style={
                                    styles.insightTitle
                                }
                            >
                                💡 Financial Insight
                            </div>

                            <div
                                style={
                                    styles.insightText
                                }
                            >
                                {totalExpenses === 0
                                    ? "Start adding your expenses to receive personalized spending insights."
                                    : totalIncome === 0
                                        ? "Add your income transactions to calculate your savings and financial health."
                                        : totalExpenses >
                                            totalIncome
                                            ? "Your expenses are currently higher than your income. Consider reducing unnecessary spending."
                                            : "Great! Your income is higher than your expenses. Keep maintaining a healthy savings habit."}
                            </div>
                        </div>

                        <div
                            style={
                                styles.insightCard
                            }
                        >
                            <div
                                style={
                                    styles.insightTitle
                                }
                            >
                                📊 Highest Expense
                            </div>

                            <div
                                style={
                                    styles.insightText
                                }
                            >
                                {highestExpense
                                    ? `${highestExpense.description} - ₹${Number(
                                          highestExpense.amount
                                      ).toFixed(2)}`
                                    : "No expense transactions yet."}
                            </div>
                        </div>

                        <div
                            style={
                                styles.insightCard
                            }
                        >
                            <div
                                style={
                                    styles.insightTitle
                                }
                            >
                                🎯 Savings Rate
                            </div>

                            <div
                                style={
                                    styles.insightText
                                }
                            >
                                {totalIncome > 0
                                    ? `${(
                                          ((totalIncome -
                                              totalExpenses) /
                                              totalIncome) *
                                          100
                                      ).toFixed(1)}%`
                                    : "0%"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* TRANSACTIONS */}

                <div style={styles.tableCard}>

                    <div
                        style={{
                            display: "flex",
                            justifyContent:
                                "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "12px",
                            marginBottom: "20px"
                        }}
                    >
                        <div
                            style={
                                styles.chartTitle
                            }
                        >
                            Recent Transactions
                        </div>

                        <button
                            type="button"
                            onClick={
                                exportTransactionsToCSV
                            }
                            style={{
                                ...styles.button,
                                ...styles.primaryButton
                            }}
                        >
                            📥 Export CSV
                        </button>
                    </div>

                    <div style={styles.filterGrid}>

                        <input
                            style={styles.input}
                            type="text"
                            placeholder="Search description or category..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                        />

                        <select
                            style={styles.input}
                            value={filterType}
                            onChange={(e) =>
                                setFilterType(
                                    e.target.value
                                )
                            }
                        >
                            <option value="all">
                                All Types
                            </option>

                            <option value="income">
                                Income
                            </option>

                            <option value="expense">
                                Expense
                            </option>
                        </select>

                        <select
                            style={styles.input}
                            value={filterCategory}
                            onChange={(e) =>
                                setFilterCategory(
                                    e.target.value
                                )
                            }
                        >
                            <option value="all">
                                All Categories
                            </option>

                            {categories.map(
                                (cat) => (
                                    <option
                                        key={cat}
                                        value={cat}
                                    >
                                        {cat}
                                    </option>
                                )
                            )}
                        </select>

                        <select
                            style={styles.input}
                            value={dateFilter}
                            onChange={(e) =>
                                setDateFilter(
                                    e.target.value
                                )
                            }
                        >
                            <option value="all">
                                All Time
                            </option>

                            <option value="last7days">
                                Last 7 Days
                            </option>

                            <option value="thismonth">
                                This Month
                            </option>

                            <option value="custom">
                                Custom Date Range
                            </option>
                        </select>

                        {dateFilter === "custom" && (
                            <>
                                <input
                                    style={
                                        styles.input
                                    }
                                    type="date"
                                    value={startDate}
                                    onChange={(e) =>
                                        setStartDate(
                                            e.target.value
                                        )
                                    }
                                />

                                <input
                                    style={
                                        styles.input
                                    }
                                    type="date"
                                    value={endDate}
                                    onChange={(e) =>
                                        setEndDate(
                                            e.target.value
                                        )
                                    }
                                />
                            </>
                        )}
                    </div>

                    {loading ? (
                        <div style={styles.empty}>
                            Loading transactions...
                        </div>
                    ) : filteredTransactions.length ===
                      0 ? (
                        <div style={styles.empty}>
                            No transactions found.
                        </div>
                    ) : (
                        <table style={styles.table}>

                            <thead>
                                <tr>
                                    <th style={styles.th}>
                                        ID
                                    </th>

                                    <th style={styles.th}>
                                        Amount
                                    </th>

                                    <th style={styles.th}>
                                        Type
                                    </th>

                                    <th style={styles.th}>
                                        Description
                                    </th>

                                    <th style={styles.th}>
                                        Category
                                    </th>

                                    <th style={styles.th}>
                                        Date
                                    </th>

                                    <th style={styles.th}>
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredTransactions.map(
                                    (transaction) => (
                                        <tr
                                            key={
                                                transaction.id
                                            }
                                        >
                                            <td
                                                style={
                                                    styles.td
                                                }
                                            >
                                                {
                                                    transaction.id
                                                }
                                            </td>

                                            <td
                                                style={{
                                                    ...styles.td,
                                                    fontWeight:
                                                        "700"
                                                }}
                                            >
                                                ₹
                                                {Number(
                                                    transaction.amount
                                                ).toFixed(
                                                    2
                                                )}
                                            </td>

                                            <td
                                                style={
                                                    styles.td
                                                }
                                            >
                                                <span
                                                    style={
                                                        transaction.type ===
                                                        "income"
                                                            ? styles.income
                                                            : styles.expense
                                                    }
                                                >
                                                    {
                                                        transaction.type
                                                    }
                                                </span>
                                            </td>

                                            <td
                                                style={
                                                    styles.td
                                                }
                                            >
                                                {
                                                    transaction.description
                                                }
                                            </td>

                                            <td
                                                style={
                                                    styles.td
                                                }
                                            >
                                                {
                                                    transaction.category
                                                }
                                            </td>

                                            <td
                                                style={
                                                    styles.td
                                                }
                                            >
                                                {transaction.transaction_date
                                                    ? new Date(
                                                          transaction.transaction_date
                                                      ).toLocaleDateString(
                                                          "en-IN"
                                                      )
                                                    : "-"}
                                            </td>

                                            <td
                                                style={
                                                    styles.td
                                                }
                                            >
                                                <button
                                                    style={
                                                        styles.editButton
                                                    }
                                                    onClick={() =>
                                                        handleEdit(
                                                            transaction
                                                        )
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    style={
                                                        styles.deleteButton
                                                    }
                                                    onClick={() =>
                                                        handleDelete(
                                                            transaction.id
                                                        )
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>

                        </table>
                    )}
                </div>

            </div>
        </div>
    );
}

export default Dashboard;