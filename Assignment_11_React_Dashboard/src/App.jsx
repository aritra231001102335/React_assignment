import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  FormControl,
  InputAdornment,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import "./App.css";

const theme = createTheme({
  palette: { primary: { main: "#5b4be8" }, background: { default: "#f7f8fc" } },
  typography: { fontFamily: "Inter, Arial, sans-serif" },
});

const orders = [
  { id: "#10481", customer: "Liam Anderson", date: "2026-12-06", category: "Electronics", amount: 1249, status: "Completed" },
  { id: "#10480", customer: "Sophia Turner", date: "2026-12-06", category: "Fashion", amount: 286, status: "Processing" },
  { id: "#10479", customer: "Noah Williams", date: "2026-12-05", category: "Home", amount: 842, status: "Pending" },
  { id: "#10478", customer: "Emma Davis", date: "2026-12-05", category: "Electronics", amount: 519, status: "Cancelled" },
  { id: "#10477", customer: "James Wilson", date: "2026-12-04", category: "Fashion", amount: 164, status: "Completed" },
  { id: "#10476", customer: "Olivia Brown", date: "2026-12-03", category: "Home", amount: 735, status: "Processing" },
];

const trend = [
  { month: "Jan", revenue: 38, sales: 28 },
  { month: "Feb", revenue: 42, sales: 34 },
  { month: "Mar", revenue: 39, sales: 31 },
  { month: "Apr", revenue: 52, sales: 40 },
  { month: "May", revenue: 48, sales: 43 },
  { month: "Jun", revenue: 61, sales: 48 },
  { month: "Jul", revenue: 58, sales: 52 },
  { month: "Aug", revenue: 68, sales: 57 },
];

const statusColors = { Completed: "#42b883", Processing: "#5b4be8", Pending: "#f2b84b", Cancelled: "#ef6b73" };

export default function App() {
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => orders.filter((order) =>
    (category === "All" || order.category === category) &&
    (status === "All" || order.status === status) &&
    (!dateFrom || order.date >= dateFrom) &&
    (!dateTo || order.date <= dateTo) &&
    (`${order.id} ${order.customer} ${order.category}`.toLowerCase().includes(search.toLowerCase()))
  ), [category, status, dateFrom, dateTo, search]);

  const statusData = ["Completed", "Processing", "Pending", "Cancelled"].map((name) => ({
    name,
    value: filtered.filter((order) => order.status === name).length,
  }));
  const revenue = filtered.reduce((sum, order) => sum + order.amount, 0);

  return (
    <ThemeProvider theme={theme}>
      <Box className="dashboard-app">
        <aside className="dashboard-sidebar">
          <div className="dashboard-logo"><span>N</span><strong>Northstar</strong></div>
          <nav>
            <button className="active"><GridViewOutlinedIcon/>Overview</button>
            <button><ShoppingBagOutlinedIcon/>Orders</button>
            <button><PeopleAltOutlinedIcon/>Customers</button>
            <button><ReceiptLongOutlinedIcon/>Reports</button>
          </nav>
          <div className="sidebar-profile"><div>AA</div><span><strong>Aritra Admin</strong><small>Administrator</small></span></div>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-header">
            <div><p>OVERVIEW</p><h1>Good morning, Aritra</h1></div>
            <div className="header-actions"><TextField size="small" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders" InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}/><button className="icon-button"><NotificationsNoneOutlinedIcon/></button></div>
          </header>

          <section className="filter-row">
            <TextField label="From" type="date" size="small" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} InputLabelProps={{ shrink: true }}/>
            <TextField label="To" type="date" size="small" value={dateTo} onChange={(e) => setDateTo(e.target.value)} InputLabelProps={{ shrink: true }}/>
            <FormControl size="small"><Select value={category} onChange={(e) => setCategory(e.target.value)}><MenuItem value="All">All categories</MenuItem><MenuItem value="Electronics">Electronics</MenuItem><MenuItem value="Fashion">Fashion</MenuItem><MenuItem value="Home">Home</MenuItem></Select></FormControl>
            <FormControl size="small"><Select value={status} onChange={(e) => setStatus(e.target.value)}><MenuItem value="All">All statuses</MenuItem>{Object.keys(statusColors).map((name) => <MenuItem value={name} key={name}>{name}</MenuItem>)}</Select></FormControl>
          </section>

          <section className="widget-grid">
            <article><span className="widget-icon violet"><ReceiptLongOutlinedIcon/></span><div><p>Revenue</p><strong>₹{revenue.toLocaleString()}</strong><small className="up">+12.5%</small></div></article>
            <article><span className="widget-icon blue"><ShoppingBagOutlinedIcon/></span><div><p>Sales</p><strong>{filtered.length * 128}</strong><small className="up">+8.2%</small></div></article>
            <article><span className="widget-icon orange"><GridViewOutlinedIcon/></span><div><p>Orders</p><strong>{filtered.length}</strong><small className="up">+4.6%</small></div></article>
            <article><span className="widget-icon green"><PeopleAltOutlinedIcon/></span><div><p>Customers</p><strong>{filtered.length ? filtered.length * 89 : 0}</strong><small className="down">-1.1%</small></div></article>
          </section>

          <section className="chart-grid">
            <article className="chart-card"><div className="chart-heading"><div><p>PERFORMANCE</p><h2>Revenue & sales trend</h2></div><span>2026</span></div><ResponsiveContainer width="100%" height={260}><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month"/><YAxis/><Tooltip/><Legend/><Line type="monotone" dataKey="revenue" stroke="#5b4be8" strokeWidth={3}/><Line type="monotone" dataKey="sales" stroke="#f2b84b" strokeWidth={3}/></LineChart></ResponsiveContainer></article>
            <article className="chart-card status-card"><div className="chart-heading"><div><p>DISTRIBUTION</p><h2>Order status</h2></div></div><div className="pie-layout"><ResponsiveContainer width="60%" height={230}><PieChart><Pie data={statusData} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={3}>{statusData.map((item) => <Cell key={item.name} fill={statusColors[item.name]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="status-legend">{statusData.map((item) => <div key={item.name}><i style={{ background: statusColors[item.name] }}/><span>{item.name}</span><strong>{item.value}</strong></div>)}</div></div></article>
          </section>

          <section className="orders-card">
            <div className="orders-heading"><div><p>LATEST ACTIVITY</p><h2>Recent orders</h2></div><Chip label={`${filtered.length} orders`} size="small"/></div>
            <Table size="small"><TableHead><TableRow><TableCell>ORDER</TableCell><TableCell>CUSTOMER</TableCell><TableCell>DATE</TableCell><TableCell>CATEGORY</TableCell><TableCell>AMOUNT</TableCell><TableCell>STATUS</TableCell></TableRow></TableHead><TableBody>{filtered.map((order) => <TableRow key={order.id}><TableCell><strong>{order.id}</strong></TableCell><TableCell>{order.customer}</TableCell><TableCell>{order.date}</TableCell><TableCell>{order.category}</TableCell><TableCell><strong>₹{order.amount.toLocaleString()}</strong></TableCell><TableCell><span className="status-chip" style={{ color: statusColors[order.status], background: `${statusColors[order.status]}18` }}><i style={{ background: statusColors[order.status] }}/>{order.status}</span></TableCell></TableRow>)}</TableBody></Table>
            {!filtered.length && <p className="no-orders">No orders match the selected filters.</p>}
          </section>
        </main>
      </Box>
    </ThemeProvider>
  );
}
