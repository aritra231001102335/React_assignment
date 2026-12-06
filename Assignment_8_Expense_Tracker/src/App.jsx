import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./App.css";

const STORAGE_KEY = "assignment8-expenses";
const categories = ["Salary", "Food", "Rent", "Transport", "Shopping", "Health", "Entertainment", "Other"];
const colors = ["#6c63ff", "#ff8a65", "#42a5f5", "#66bb6a", "#ab47bc", "#ef5350", "#ffa726", "#78909c"];

function getInitialTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
      { id: 1, title: "Monthly Salary", amount: 5200, type: "income", category: "Salary", date: "2026-12-01" },
      { id: 2, title: "Apartment Rent", amount: 1450, type: "expense", category: "Rent", date: "2026-12-02" },
      { id: 3, title: "Groceries", amount: 186, type: "expense", category: "Food", date: "2026-12-03" },
      { id: 4, title: "Metro pass", amount: 72, type: "expense", category: "Transport", date: "2026-12-04" },
      { id: 5, title: "Freelance project", amount: 850, type: "income", category: "Other", date: "2026-12-05" },
    ];
  } catch {
    return [];
  }
}

export default function App() {
  const [transactions, setTransactions] = useState(getInitialTransactions);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [month, setMonth] = useState("2026-12");
  const [form, setForm] = useState({ title: "", amount: "", type: "expense", category: "Food", date: "2026-12-06" });

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(translationsSafe(transactions))), [transactions]);

  function translationsSafe(items) {
    return items;
  }

  const filtered = useMemo(() => transactions.filter((item) =>
    (!month || item.date.startsWith(month)) &&
    (category === "All" || item.category === category) &&
    item.title.toLowerCase().includes(search.toLowerCase())
  ), [transactions, month, category, search]);

  const income = filtered.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expenses = filtered.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);

  const expenseByCategory = useMemo(() => categories.map((name) => ({
    name,
    value: filtered.filter((item) => item.type === "expense" && item.category === name).reduce((sum, item) => sum + item.amount, 0),
  })).filter((item) => item.value > 0), [filtered]);

  const incomeExpense = [
    { name: "This month", income, expense: expenses },
  ];

  const dailyExpenses = useMemo(() => {
    const totals = {};
    filtered.filter((item) => item.type === "expense").forEach((item) => {
      totals[item.date] = (totals[item.date] || 0) + item.amount;
    });
    return Object.entries(totals).sort(([a], [b]) => a.localeCompare(b)).map(([date, amount]) => ({ date: date.slice(8), amount }));
  }, [filtered]);

  function submit(event) {
    event.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0 || !form.date) return;
    setTransactions((items) => [{ ...form, id: Date.now(), amount: Number(form.amount), title: form.title.trim() }, ...items]);
    setForm({ title: "", amount: "", type: "expense", category: "Food", date: form.date });
  }

  function exportCsv() {
    const header = ["Title", "Amount", "Type", "Category", "Date"];
    const rows = filtered.map((item) => [item.title, item.amount, item.type, item.category, item.date]);
    const csv = [header, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "expense-tracker.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <main className="expense-app">
      <aside>
        <div className="logo"><span>₹</span><strong>Montra</strong></div>
        <nav><a className="active" href="#overview">Overview</a><a href="#transactions">Transactions</a></nav>
        <button className="export-side" onClick={exportCsv}>Export CSV</button>
      </aside>
      <section className="expense-content">
        <header>
          <div><p>December overview</p><h1>Good morning, Alex</h1></div>
          <div className="controls"><input type="month" value={month} onChange={(e) => setMonth(e.target.value)} /><button onClick={exportCsv}>Download</button></div>
        </header>

        <section className="summary-grid" id="overview">
          <article><span>Monthly income</span><strong>₹{income.toLocaleString()}</strong><small>+8.2% from last month</small></article>
          <article><span>Monthly expenses</span><strong>₹{expenses.toLocaleString()}</strong><small>{income ? ((expenses / income) * 100).toFixed(1) : 0}% of income</small></article>
          <article><span>Balance</span><strong>₹{(income - expenses).toLocaleString()}</strong><small>Available to spend</small></article>
        </section>

        <section className="workspace">
          <div className="charts">
            <article className="chart-card"><div className="card-title"><h2>Expense by category</h2></div>
              <div className="pie-wrap"><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={expenseByCategory} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>{expenseByCategory.map((entry, i) => <Cell key={entry.name} fill={colors[categories.indexOf(entry.name) % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
            </article>
            <article className="chart-card"><div className="card-title"><h2>Income vs expense</h2></div>
              <ResponsiveContainer width="100%" height={220}><BarChart data={incomeExpense}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis/><Tooltip/><Legend/><Bar dataKey="income" fill="#66bb6a" radius={[5,5,0,0]}/><Bar dataKey="expense" fill="#ff8a65" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>
            </article>
            <article className="chart-card wide"><div className="card-title"><h2>Daily expense trend</h2></div>
              <ResponsiveContainer width="100%" height={220}><LineChart data={dailyExpenses}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="date"/><YAxis/><Tooltip/><Line type="monotone" dataKey="amount" stroke="#6c63ff" strokeWidth={3} dot={{ r: 4 }}/></LineChart></ResponsiveContainer>
            </article>
          </div>

          <aside className="entry-panel">
            <h2>Add transaction</h2>
            <form onSubmit={submit}>
              <label>Title<input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g. Dinner"/></label>
              <label>Amount<input type="number" min="1" step="0.01" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} placeholder="0.00"/></label>
              <div className="type-toggle"><button type="button" className={form.type === "income" ? "selected" : ""} onClick={() => setForm({...form, type: "income"})}>Income</button><button type="button" className={form.type === "expense" ? "selected expense" : ""} onClick={() => setForm({...form, type: "expense"})}>Expense</button></div>
              <label>Category<select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>{categories.map((name) => <option key={name}>{name}</option>)}</select></label>
              <label>Date<input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})}/></label>
              <button className="add-button" type="submit">Add transaction</button>
            </form>
          </aside>
        </section>

        <section className="transaction-section" id="transactions">
          <div className="transaction-heading"><h2>Recent transactions</h2><div><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search"/><select value={category} onChange={(e) => setCategory(e.target.value)}><option>All</option>{categories.map((name) => <option key={name}>{name}</option>)}</select></div></div>
          <div className="transaction-list">{filtered.length ? filtered.map((item) => <article key={item.id}><div className={`icon ${item.type}`}>{item.category[0]}</div><div><strong>{item.title}</strong><small>{item.category} • {item.date}</small></div><b className={item.type}>{item.type === "income" ? "+" : "-"}₹{item.amount.toLocaleString()}</b><button aria-label={`Delete ${item.title}`} onClick={() => setTransactions((items) => items.filter((current) => current.id !== item.id))}>×</button></article>) : <p className="empty">No transactions match this filter.</p>}</div>
        </section>
      </section>
    </main>
  );
}
