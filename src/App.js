

import React, { useEffect, useState } from "react";
import Modal from "react-modal";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import "./App.css";

Modal.setAppElement("#root");

const COLORS = ["#8b5cf6", "#06b6d4", "#f59e0b"];

function App() {
  const [balance, setBalance] = useState(() => {
    const saved = localStorage.getItem("walletBalance");
    return saved !== null ? Number(saved) : 5000;
  });

  const [expenses, setExpenses] = useState(() => {
    return JSON.parse(localStorage.getItem("expenses") || "[]");
  });

  const [incomeModal, setIncomeModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);
  const [income, setIncome] = useState("");
  const [form, setForm] = useState({
    title: "",
    price: "",
    category: "Food",
    date: "",
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem("walletBalance", String(balance));
  }, [balance]);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  const openExpenseModal = () => {
    setEditingId(null);
    setForm({ title: "", price: "", category: "Food", date: "" });
    setExpenseModal(true);
  };

  const addIncome = (e) => {
    e.preventDefault();
    const amount = Number(income);

    if (!amount || amount <= 0) {
      alert("Enter a valid income amount.");
      return;
    }

    setBalance((previous) => previous + amount);
    setIncome("");
    setIncomeModal(false);
  };

  const saveExpense = (e) => {
    e.preventDefault();

    const amount = Number(form.price);

    if (!form.title.trim() || !amount || amount <= 0 || !form.date) {
      alert("Please fill all fields with valid values.");
      return;
    }

    if (editingId) {
      const oldExpense = expenses.find((item) => item.id === editingId);
      const difference = amount - Number(oldExpense.price);

      if (difference > balance) {
        alert("Insufficient wallet balance.");
        return;
      }

      setBalance((previous) => previous - difference);
      setExpenses((previous) =>
        previous.map((item) =>
          item.id === editingId ? { ...form, price: amount, id: editingId } : item
        )
      );
    } else {
      if (amount > balance) {
        alert("Insufficient wallet balance.");
        return;
      }

      const newExpense = {
        ...form,
        price: amount,
        id: Date.now(),
      };

      setExpenses((previous) => [newExpense, ...previous]);
      setBalance((previous) => previous - amount);
    }

    setExpenseModal(false);
    setEditingId(null);
    setForm({ title: "", price: "", category: "Food", date: "" });
  };

  const editExpense = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      price: String(item.price),
      category: item.category,
      date: item.date,
    });
    setExpenseModal(true);
  };

  const deleteExpense = (item) => {
    setExpenses((previous) =>
      previous.filter((expense) => expense.id !== item.id)
    );
    setBalance((previous) => previous + Number(item.price));
  };

  const categoryData = ["Food", "Entertainment", "Travel"].map(
    (category) => ({
      name: category,
      value: expenses
        .filter((item) => item.category === category)
        .reduce((sum, item) => sum + Number(item.price), 0),
    })
  );

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">PERSONAL FINANCE</p>
          <h1>Expense Tracker</h1>
          <p className="subtitle">Manage your money. Track your progress.</p>
        </div>

        <div className="header-actions">
          <button className="income-btn" onClick={() => setIncomeModal(true)}>
            + Add Income
          </button>
          <button className="expense-btn" onClick={openExpenseModal}>
            + Add Expense
          </button>
        </div>
      </header>

      <main>
        <section className="summary-grid">
          <div className="summary-card wallet-card">
            <p>Wallet Balance</p>
            <h2>₹{balance.toLocaleString("en-IN")}</h2>
            <span>Available balance</span>
          </div>

          <div className="summary-card expense-card">
            <p>Expenses</p>
            <h2>₹{totalExpenses.toLocaleString("en-IN")}</h2>
            <span>Total recorded expenses</span>
          </div>

          <div className="summary-card income-card">
            <p>Total Transactions</p>
            <h2>{expenses.length}</h2>
            <span>Recorded expenses</span>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent Transactions</h2>
                <p>Your latest spending activity</p>
              </div>
              <button className="small-add" onClick={openExpenseModal}>
                + Add
              </button>
            </div>

            {expenses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">₹</div>
                <h3>No transactions yet</h3>
                <p>Add your first expense to get started.</p>
              </div>
            ) : (
              <div className="transaction-list">
                {expenses.map((item) => (
                  <div className="transaction" key={item.id}>
                    <div className="transaction-icon">
                      {item.category === "Food"
                        ? "🍽️"
                        : item.category === "Travel"
                        ? "✈️"
                        : "🎬"}
                    </div>

                    <div className="transaction-info">
                      <strong>{item.title}</strong>
                      <span>
                        {item.category} · {item.date}
                      </span>
                    </div>

                    <div className="transaction-amount">
                      <strong>-₹{Number(item.price).toLocaleString("en-IN")}</strong>
                      <div className="transaction-actions">
                        <button onClick={() => editExpense(item)}>Edit</button>
                        <button onClick={() => deleteExpense(item)}>Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel chart-panel">
            <h2>Expense Breakdown</h2>
            <p>Spending by category</p>

            {totalExpenses === 0 ? (
              <div className="empty-state chart-empty">
                <p>Your expense chart will appear here.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData.filter((item) => item.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}

            <div className="legend">
              {categoryData.map((item, index) => (
                <span key={item.name}>
                  <i style={{ background: COLORS[index] }} />
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="panel chart-panel monthly-panel">
          <h2>Spending Overview</h2>
          <p>Recorded expenses by category</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </main>

      <Modal
        isOpen={incomeModal}
        onRequestClose={() => setIncomeModal(false)}
        className="modal"
        overlayClassName="modal-overlay"
        contentLabel="Add Income"
      >
        <button className="close-btn" onClick={() => setIncomeModal(false)}>
          ×
        </button>
        <h2>Add Income</h2>
        <p>Increase your available wallet balance.</p>

        <form onSubmit={addIncome}>
          <label>Income Amount</label>
          <input
            type="number"
            placeholder="Income Amount"
            min="1"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            required
          />
          <button className="submit-btn" type="submit">
            Add Balance
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={expenseModal}
        onRequestClose={() => setExpenseModal(false)}
        className="modal"
        overlayClassName="modal-overlay"
        contentLabel="Add Expense"
      >
        <button className="close-btn" onClick={() => setExpenseModal(false)}>
          ×
        </button>
        <h2>{editingId ? "Edit Expense" : "Add Expense"}</h2>
        <p>Enter the details of your transaction.</p>

        <form onSubmit={saveExpense}>
          <label>Expense Title</label>
          <input
            name="title"
            type="text"
            placeholder="Expense title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

          <label>Expense Amount</label>
          <input
            name="price"
            type="number"
            placeholder="Expense amount"
            min="1"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />

          <label>Category</label>
          <select
            name="category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="Food">Food</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Travel">Travel</option>
          </select>

          <label>Date</label>
          <input
            name="date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />

          <button className="submit-btn" type="submit">
            {editingId ? "Update Expense" : "Add Expense"}
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default App;
