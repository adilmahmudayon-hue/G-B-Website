import ProductManagement from "./ProductManagement";
import { useMemo, useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  ChartNoAxesCombined,
  Settings,
  Menu,
  X,
  Bell,
  Search,
  TrendingUp,
  Clock,
  CheckCircle,
  Truck,
  AlertTriangle,
  Eye,
  Printer,
  Phone,
  MapPin,
  ClipboardList,
  Ban,
  Save,
  ArrowUpRight,
} from "lucide-react";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Delivered"
  | "Cancelled";

type OrderItem = {
  name: string;
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  customer: string;
  phone: string;
  address: string;
  area: "Dhaka" | "Outside Dhaka";
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
  payment: string;
  date: string;
  notes: string;
};

const initialOrders: Order[] = [
  {
    id: "GB-1025",
    customer: "Nusrat Jahan",
    phone: "01700000001",
    address: "Dhanmondi, Dhaka",
    area: "Dhaka",
    items: [
      { name: "Beauty Cream", quantity: 2, price: 450 },
      { name: "Face Wash", quantity: 1, price: 320 },
    ],
    subtotal: 1220,
    delivery: 70,
    total: 1290,
    status: "Pending",
    payment: "Cash on Delivery",
    date: "2026-11-26",
    notes: "Please call before delivery.",
  },
  {
    id: "GB-1024",
    customer: "Sadia Akter",
    phone: "01700000002",
    address: "Uttara, Dhaka",
    area: "Dhaka",
    items: [{ name: "Lipstick", quantity: 2, price: 550 }],
    subtotal: 1100,
    delivery: 70,
    total: 1170,
    status: "Confirmed",
    payment: "Cash on Delivery",
    date: "2026-11-26",
    notes: "",
  },
  {
    id: "GB-1023",
    customer: "Mim Rahman",
    phone: "01700000003",
    address: "Chattogram, Bangladesh",
    area: "Outside Dhaka",
    items: [{ name: "Skin Care Set", quantity: 1, price: 1850 }],
    subtotal: 1850,
    delivery: 150,
    total: 2000,
    status: "Completed",
    payment: "Cash on Delivery",
    date: "2026-11-25",
    notes: "",
  },
  {
    id: "GB-1022",
    customer: "Farzana Islam",
    phone: "01700000004",
    address: "Mirpur, Dhaka",
    area: "Dhaka",
    items: [{ name: "Body Lotion", quantity: 3, price: 400 }],
    subtotal: 1200,
    delivery: 70,
    total: 1270,
    status: "Delivered",
    payment: "Cash on Delivery",
    date: "2026-11-24",
    notes: "Leave with security if unavailable.",
  },
  {
    id: "GB-1021",
    customer: "Tanjila Ahmed",
    phone: "01700000005",
    address: "Rajshahi, Bangladesh",
    area: "Outside Dhaka",
    items: [{ name: "Beauty Cream", quantity: 1, price: 450 }],
    subtotal: 450,
    delivery: 150,
    total: 600,
    status: "Cancelled",
    payment: "Cash on Delivery",
    date: "2026-11-23",
    notes: "Customer cancelled.",
  },
];

const money = (amount: number) =>
  `৳${amount.toLocaleString("en-BD")}`;

function App() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [dhakaDelivery, setDhakaDelivery] = useState(70);
  const [outsideDelivery, setOutsideDelivery] = useState(150);
  const [deliverySaved, setDeliverySaved] = useState(false);

 const [totalProducts, setTotalProducts] = useState(() => {
  try {
    const saved = localStorage.getItem("gb-admin-products");
    return saved ? JSON.parse(saved).length : 0;
  } catch {
    return 0;
  }
});

  const totalCustomers = new Set(orders.map((order) => order.phone)).size;

  const totalSales = orders
    .filter(
      (order) =>
        order.status === "Completed" || order.status === "Delivered"
    )
    .reduce((sum, order) => sum + order.subtotal, 0);

  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const confirmedCount = orders.filter(
    (order) => order.status === "Confirmed"
  ).length;

  const completedCount = orders.filter(
    (order) =>
      order.status === "Completed" || order.status === "Delivered"
  ).length;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.customer.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.phone.includes(orderSearch);

      const matchesFilter =
        orderFilter === "All" || order.status === orderFilter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, orderSearch, orderFilter]);

  function updateOrderStatus(orderId: string, status: OrderStatus) {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );

    setSelectedOrder((currentOrder) =>
      currentOrder?.id === orderId
        ? { ...currentOrder, status }
        : currentOrder
    );
  }

  function saveDeliverySettings() {
    setDeliverySaved(true);
    window.setTimeout(() => setDeliverySaved(false), 2500);
  }

  function openPage(page: string) {
    setActivePage(page);
    setSidebarOpen(false);
  }

  function printReceipt() {
    window.print();
  }

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Orders", icon: ShoppingBag },
    { name: "Products", icon: Package },
    { name: "Customers", icon: Users },
    { name: "Sales Reports", icon: ChartNoAxesCombined },
    { name: "Settings", icon: Settings },
  ];

  return (
    <div className="admin-app">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">G&B</div>
          <div>
            <h2>Gorgeous&Beautiful</h2>
            <span>Admin Panel</span>
          </div>
          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`sidebar-link ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.name === "Orders" && pendingCount > 0 && (
                  <span className="sidebar-count">{pendingCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">
              <AlertTriangle size={20} />
            </div>
            <strong>Need assistance?</strong>
            <p>Contact your website administrator.</p>
          </div>

          <div className="sidebar-profile">
            <div className="profile-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Store Manager</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>Admin</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <button className="topbar-icon" aria-label="Notifications">
              <Bell size={20} />
              {pendingCount > 0 && <span className="notification-dot" />}
            </button>

            <div className="topbar-user">
              <div className="profile-avatar">A</div>
              <div className="topbar-user-info">
                <strong>Admin</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {/* DASHBOARD */}
          {activePage === "Dashboard" && (
            <section className="dashboard-page">
              <div className="page-heading">
                <div>
                  <p className="eyebrow">STORE OVERVIEW</p>
                  <h1>Dashboard</h1>
                  <p className="page-subtitle">
                    Manage your store and monitor your business.
                  </p>
                </div>
              </div>

              <div className="dashboard-stats">
                <div className="stat-card">
                  <div className="stat-icon purple">
                    <ShoppingBag size={22} />
                  </div>
                  <div className="stat-info">
                    <span>Total Orders</span>
                    <h2>{orders.length}</h2>
                  </div>
                  <div className="stat-bottom">
                    <span>All order records</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon pink">
                    <Package size={22} />
                  </div>
                  <div className="stat-info">
                    <span>Total Products</span>
                    <h2>{totalProducts}</h2>
                  </div>
                  <div className="stat-bottom">
                    <span>Products in store</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">
                    <Users size={22} />
                  </div>
                  <div className="stat-info">
                    <span>Total Customers</span>
                    <h2>{totalCustomers}</h2>
                  </div>
                  <div className="stat-bottom">
                    <span>Unique order contacts</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">
                    <TrendingUp size={22} />
                  </div>
                  <div className="stat-info">
                    <span>Total Sales</span>
                    <h2>{money(totalSales)}</h2>
                  </div>
                  <div className="stat-bottom">
                    <span>Completed and delivered</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              </div>

              <div className="dashboard-lower">
                <section className="admin-panel delivery-settings-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Delivery Settings</h2>
                      <p>Customize your delivery charges.</p>
                    </div>
                    <div className="panel-icon">
                      <Truck size={21} />
                    </div>
                  </div>

                  <div className="delivery-settings-grid">
                    <div className="delivery-setting-field">
                      <label htmlFor="dhaka-delivery">
                        Inside Dhaka
                      </label>
                      <div className="delivery-input-wrap">
                        <span>৳</span>
                        <input
                          id="dhaka-delivery"
                          type="number"
                          min="0"
                          value={dhakaDelivery}
                          onChange={(event) => {
                            setDhakaDelivery(
                              Math.max(0, Number(event.target.value))
                            );
                            setDeliverySaved(false);
                          }}
                        />
                      </div>
                    </div>

                    <div className="delivery-setting-field">
                      <label htmlFor="outside-delivery">
                        Outside Dhaka
                      </label>
                      <div className="delivery-input-wrap">
                        <span>৳</span>
                        <input
                          id="outside-delivery"
                          type="number"
                          min="0"
                          value={outsideDelivery}
                          onChange={(event) => {
                            setOutsideDelivery(
                              Math.max(0, Number(event.target.value))
                            );
                            setDeliverySaved(false);
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="delivery-settings-footer">
                    <p>
                      <Truck size={15} />
                      Delivery fees are shown in Bangladeshi Taka.
                    </p>

                    <button
                      className="primary-button"
                      onClick={saveDeliverySettings}
                    >
                      <Save size={17} />
                      Save Settings
                    </button>
                  </div>

                  {deliverySaved && (
                    <div className="settings-saved">
                      <CheckCircle size={16} />
                      Delivery settings saved locally.
                    </div>
                  )}
                </section>

                <section className="admin-panel order-summary-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Order Summary</h2>
                      <p>Current order status overview.</p>
                    </div>
                    <div className="panel-icon">
                      <ClipboardList size={21} />
                    </div>
                  </div>

                  <div className="summary-status-list">
                    <div className="summary-status-row">
                      <span className="summary-status-label">
                        <span className="status-dot pending-dot" />
                        Pending
                      </span>
                      <strong>{pendingCount}</strong>
                    </div>

                    <div className="summary-status-row">
                      <span className="summary-status-label">
                        <span className="status-dot confirmed-dot" />
                        Confirmed
                      </span>
                      <strong>{confirmedCount}</strong>
                    </div>

                    <div className="summary-status-row">
                      <span className="summary-status-label">
                        <span className="status-dot completed-dot" />
                        Completed / Delivered
                      </span>
                      <strong>{completedCount}</strong>
                    </div>
                  </div>

                  <button
                    className="secondary-button full-width"
                    onClick={() => openPage("Orders")}
                  >
                    Manage Orders
                    <ArrowUpRight size={17} />
                  </button>
                </section>
              </div>
            </section>
          )}

          {/* ORDERS */}
          {activePage === "Orders" && (
            <section className="orders-page">
              <div className="page-heading">
                <div>
                  <p className="eyebrow">ORDER MANAGEMENT</p>
                  <h1>Orders</h1>
                  <p className="page-subtitle">
                    View orders and control their status.
                  </p>
                </div>

                <div className="heading-action">
                  <span className="order-total-label">
                    {orders.length} total orders
                  </span>
                </div>
              </div>

              <div className="order-summary-cards">
                <div className="order-summary-card">
                  <div className="summary-card-icon pending">
                    <Clock size={20} />
                  </div>
                  <div>
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                  </div>
                </div>

                <div className="order-summary-card">
                  <div className="summary-card-icon confirmed">
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <span>Confirmed</span>
                    <strong>{confirmedCount}</strong>
                  </div>
                </div>

                <div className="order-summary-card">
                  <div className="summary-card-icon completed">
                    <ClipboardList size={20} />
                  </div>
                  <div>
                    <span>Completed</span>
                    <strong>{completedCount}</strong>
                  </div>
                </div>

                <div className="order-summary-card">
                  <div className="summary-card-icon cancelled">
                    <Ban size={20} />
                  </div>
                  <div>
                    <span>Cancelled</span>
                    <strong>
                      {
                        orders.filter(
                          (order) => order.status === "Cancelled"
                        ).length
                      }
                    </strong>
                  </div>
                </div>
              </div>

              <section className="admin-panel orders-table-panel">
                <div className="orders-toolbar">
                  <div className="orders-toolbar-title">
                    <h2>All Orders</h2>
                    <span>{filteredOrders.length} results</span>
                  </div>

                  <div className="orders-toolbar-controls">
                    <div className="search-box">
                      <Search size={18} />
                      <input
                        type="text"
                        placeholder="Search order or customer..."
                        value={orderSearch}
                        onChange={(event) =>
                          setOrderSearch(event.target.value)
                        }
                      />
                    </div>

                    <select
                      className="order-filter-select"
                      value={orderFilter}
                      onChange={(event) =>
                        setOrderFilter(event.target.value)
                      }
                    >
                      <option value="All">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order.id}>
                          <td>
                            <strong className="order-id">{order.id}</strong>
                          </td>

                          <td>
                            <div className="customer-cell">
                              <strong>{order.customer}</strong>
                              <span>{order.phone}</span>
                            </div>
                          </td>

                          <td>{order.date}</td>
                          <td>
                            <strong>{money(order.total)}</strong>
                          </td>

                          <td>
                            <span
                              className={`status-badge ${order.status
                                .toLowerCase()
                                .replace(" ", "-")}`}
                            >
                              {order.status}
                            </span>
                          </td>

                          <td>
                            <button
                              className="table-action-button"
                              onClick={() => setSelectedOrder(order)}
                              title="View order"
                            >
                              <Eye size={17} />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}

                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="empty-table">
                            No orders found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </section>
          )}

         
{/* PRODUCTS */}
{activePage === "Products" && (
  <ProductManagement onProductCountChange={setTotalProducts} />
)}


          {/* CUSTOMERS */}
          {activePage === "Customers" && (
            <section className="placeholder-page">
              <div className="page-heading">
                <div>
                  <p className="eyebrow">CUSTOMER MANAGEMENT</p>
                  <h1>Customers</h1>
                  <p className="page-subtitle">
                    View customers who have placed orders.
                  </p>
                </div>
              </div>

              <div className="admin-panel">
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Total Orders</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from(
                        new Map(
                          orders.map((order) => [order.phone, order])
                        ).values()
                      ).map((customer) => (
                        <tr key={customer.phone}>
                          <td>
                            <strong>{customer.customer}</strong>
                          </td>
                          <td>{customer.phone}</td>
                          <td>
                            {
                              orders.filter(
                                (order) => order.phone === customer.phone
                              ).length
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* SALES REPORTS */}
          {activePage === "Sales Reports" && (
            <section className="placeholder-page">
              <div className="page-heading">
                <div>
                  <p className="eyebrow">BUSINESS PERFORMANCE</p>
                  <h1>Sales Reports</h1>
                  <p className="page-subtitle">
                    Overview of completed and delivered sales.
                  </p>
                </div>
              </div>

              <div className="dashboard-stats">
                <div className="stat-card">
                  <div className="stat-icon green">
                    <TrendingUp size={22} />
                  </div>
                  <div className="stat-info">
                    <span>Total Sales</span>
                    <h2>{money(totalSales)}</h2>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon purple">
                    <ShoppingBag size={22} />
                  </div>
                  <div className="stat-info">
                    <span>Completed Orders</span>
                    <h2>{completedCount}</h2>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SETTINGS */}
          {activePage === "Settings" && (
            <section className="placeholder-page">
              <div className="page-heading">
                <div>
                  <p className="eyebrow">STORE CONFIGURATION</p>
                  <h1>Settings</h1>
                  <p className="page-subtitle">
                    Configure basic store settings.
                  </p>
                </div>
              </div>

              <div className="admin-panel placeholder-panel">
                <div className="placeholder-icon">
                  <Settings size={30} />
                </div>
                <h2>Store Settings</h2>
                <p>
                  Store information, payment settings, and other
                  configurations will be added here.
                </p>
              </div>
            </section>
          )}

          <footer className="admin-footer">
            <span>© 2026 Gorgeous&Beautiful</span>
            <span>Admin Dashboard</span>
          </footer>
        </div>
      </main>

      {/* ORDER RECEIPT MODAL */}
      {selectedOrder && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="receipt-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="receipt-modal-header no-print">
              <div>
                <p className="eyebrow">ORDER DETAILS</p>
                <h2>{selectedOrder.id}</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close receipt"
              >
                <X size={21} />
              </button>
            </div>

            <div className="receipt-content">
              <div className="receipt-brand">
                <div className="brand-mark">G&B</div>
                <div>
                  <h2>Gorgeous&Beautiful</h2>
                  <p>We believe that you are Gorgeous</p>
                </div>
              </div>

              <div className="receipt-title">
                <h3>ORDER RECEIPT</h3>
                <span>{selectedOrder.id}</span>
              </div>

              <div className="receipt-details-grid">
                <div>
                  <span>Customer</span>
                  <strong>{selectedOrder.customer}</strong>
                </div>

                <div>
                  <span>Order Date</span>
                  <strong>{selectedOrder.date}</strong>
                </div>

                <div>
                  <span>
                    <Phone size={14} /> Phone
                  </span>
                  <strong>{selectedOrder.phone}</strong>
                </div>

                <div>
                  <span>
                    <MapPin size={14} /> Delivery Address
                  </span>
                  <strong>{selectedOrder.address}</strong>
                </div>
              </div>

              <div className="receipt-items">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedOrder.items.map((item, index) => (
                      <tr key={`${item.name}-${index}`}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{money(item.price)}</td>
                        <td>{money(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="receipt-totals">
                <div>
                  <span>Subtotal</span>
                  <strong>{money(selectedOrder.subtotal)}</strong>
                </div>

                <div>
                  <span>Delivery Charge</span>
                  <strong>{money(selectedOrder.delivery)}</strong>
                </div>

                <div className="receipt-grand-total">
                  <span>Total</span>
                  <strong>{money(selectedOrder.total)}</strong>
                </div>
              </div>

              <div className="receipt-bottom-details">
                <div>
                  <span>Payment Method</span>
                  <strong>{selectedOrder.payment}</strong>
                </div>

                <div>
                  <span>Order Status</span>
                  <strong>{selectedOrder.status}</strong>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="receipt-notes">
                  <strong>Customer Notes</strong>
                  <p>{selectedOrder.notes}</p>
                </div>
              )}

              <p className="receipt-thank-you">
                Thank you for shopping with Gorgeous&Beautiful!
              </p>
            </div>

            <div className="receipt-actions no-print">
              <div className="receipt-status-control">
                <label htmlFor="order-status">Change Order Status</label>
                <select
                  id="order-status"
                  className="admin-status-select"
                  value={selectedOrder.status}
                  onChange={(event) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      event.target.value as OrderStatus
                    )
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <button
                className="primary-button"
                onClick={printReceipt}
              >
                <Printer size={17} />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
