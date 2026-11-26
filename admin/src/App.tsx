
import { useMemo, useState } from "react";
import {
  LayoutDashboard, ShoppingBag, Package, Users, ChartNoAxesCombined,
  Settings, Menu, X, Bell, Search, TrendingUp, Clock,
  CheckCircle, Truck, AlertTriangle, Plus, ArrowUpRight,
  Eye, Printer, Phone, MapPin,
  ClipboardList, Ban
} from "lucide-react";
import "./App.css";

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
    phone: "01712345678",
    address: "House 12, Road 5, Dhanmondi, Dhaka",
    area: "Dhaka",
    items: [
      { name: "Glow Face Cream", quantity: 1, price: 1250 },
      { name: "Beauty Essentials", quantity: 1, price: 950 }
    ],
    subtotal: 2200,
    delivery: 70,
    total: 2270,
    status: "Pending",
    payment: "Cash on Delivery",
    date: "26 Nov 2026, 10:30 AM",
    notes: "Please call before delivery."
  },
  {
    id: "GB-1024",
    customer: "Sadia Rahman",
    phone: "01812345678",
    address: "Uttara Sector 7, Dhaka",
    area: "Dhaka",
    items: [
      { name: "Vitamin C Serum", quantity: 1, price: 1850 }
    ],
    subtotal: 1850,
    delivery: 70,
    total: 1920,
    status: "Confirmed",
    payment: "Cash on Delivery",
    date: "26 Nov 2026, 09:15 AM",
    notes: ""
  },
  {
    id: "GB-1023",
    customer: "Ayesha Khan",
    phone: "01912345678",
    address: "Agrabad, Chittagong",
    area: "Outside Dhaka",
    items: [
      { name: "Skin Care Combo", quantity: 1, price: 2450 }
    ],
    subtotal: 2450,
    delivery: 150,
    total: 2600,
    status: "Completed",
    payment: "Cash on Delivery",
    date: "25 Nov 2026, 04:20 PM",
    notes: ""
  },
  {
    id: "GB-1022",
    customer: "Maliha Ahmed",
    phone: "01612345678",
    address: "Narayanganj Sadar, Narayanganj",
    area: "Outside Dhaka",
    items: [
      { name: "Beauty Essentials", quantity: 1, price: 950 }
    ],
    subtotal: 950,
    delivery: 150,
    total: 1100,
    status: "Delivered",
    payment: "Cash on Delivery",
    date: "24 Nov 2026, 11:00 AM",
    notes: ""
  },
  {
    id: "GB-1021",
    customer: "Farhana Islam",
    phone: "01512345678",
    address: "Mirpur 10, Dhaka",
    area: "Dhaka",
    items: [
      { name: "Glow Face Cream", quantity: 2, price: 1250 }
    ],
    subtotal: 2500,
    delivery: 70,
    total: 2570,
    status: "Cancelled",
    payment: "Cash on Delivery",
    date: "23 Nov 2026, 02:10 PM",
    notes: "Customer requested cancellation."
  }
];

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Orders", icon: ShoppingBag },
  { name: "Products", icon: Package },
  { name: "Customers", icon: Users },
  { name: "Sales Reports", icon: ChartNoAxesCombined },
  { name: "Settings", icon: Settings }
];

const money = (amount: number) =>
  `৳ ${amount.toLocaleString("en-BD")}`;

function App() {
  const [active, setActive] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderFilter, setOrderFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");

  const totalSales = orders
    .filter(order => order.status === "Completed" || order.status === "Delivered")
    .reduce((sum, order) => sum + order.total, 0);

  const pendingCount = orders.filter(
    order => order.status === "Pending"
  ).length;

  const completedCount = orders.filter(
    order => order.status === "Completed" || order.status === "Delivered"
  ).length;

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesFilter =
        orderFilter === "All" || order.status === orderFilter;

      const query = orderSearch.toLowerCase().trim();

      const matchesSearch =
        order.id.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query) ||
        order.phone.includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [orders, orderFilter, orderSearch]);

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(current =>
      current.map(order =>
        order.id === orderId ? { ...order, status } : order
      )
    );

    setSelectedOrder(current =>
      current?.id === orderId ? { ...current, status } : current
    );
  };

  const statusClass = (status: OrderStatus) =>
    status.toLowerCase().replace(" ", "-");

  const printReceipt = () => {
    window.print();
  };

  const openPage = (page: string) => {
    setActive(page);
    setSidebarOpen(false);
    setSelectedOrder(null);
  };

  return (
    <div className="admin-layout">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">G&B</div>
          <div>
            <h2>Gorgeous & Beautiful</h2>
            <span>OWNER PANEL</span>
          </div>
          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav>
          {menuItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? "active" : ""}`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {active === item.name && <span className="active-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Need assistance?</strong>
            <p>Contact your G&B support team.</p>
            <a href="mailto:gorgeousbeautiful2017@gmail.com">
              Get help
            </a>
          </div>

          <div className="owner-profile">
            <div className="owner-avatar">GB</div>
            <div>
              <strong>Store Owner</strong>
              <span>Administrator</span>
            </div>
            <Settings size={18} />
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu />
            </button>

            <div>
              <span className="breadcrumb">G&B / {active}</span>
              <h1>{active}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <button className="icon-button">
              <Search />
            </button>
            <button className="icon-button notification">
              <Bell />
              <i />
            </button>
            <div className="top-owner">
              <div className="owner-avatar">GB</div>
              <span>Owner</span>
            </div>
          </div>
        </header>

        {/* DASHBOARD */}
        {active === "Dashboard" && (
          <div className="dashboard">
            <section className="welcome-section">
              <div>
                <span className="welcome-tag">STORE OVERVIEW</span>
                <h2>Welcome back, Owner! 👋</h2>
                <p>Here's what's happening with your store today.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => openPage("Products")}
              >
                <Plus size={17} /> Add New Product
              </button>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Sales</span>
                  <div className="stat-icon purple"><TrendingUp /></div>
                </div>
                <h2>{money(totalSales)}</h2>
                <span className="stat-note">Completed and delivered orders</span>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Orders</span>
                  <div className="stat-icon pink"><ShoppingBag /></div>
                </div>
                <h2>{orders.length}</h2>
                <span className="stat-note">All received orders</span>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Pending Orders</span>
                  <div className="stat-icon orange"><Clock /></div>
                </div>
                <h2>{pendingCount}</h2>
                <span className="stat-note">Awaiting confirmation</span>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Completed Orders</span>
                  <div className="stat-icon green"><CheckCircle /></div>
                </div>
                <h2>{completedCount}</h2>
                <span className="stat-note">Completed or delivered</span>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="panel orders-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Orders</h3>
                    <p>Keep track of your latest orders</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => openPage("Orders")}
                  >
                    View all <ArrowUpRight size={15} />
                  </button>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>ORDER ID</th>
                        <th>CUSTOMER</th>
                        <th>PRODUCT</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 4).map(order => (
                        <tr key={order.id}>
                          <td className="order-id">#{order.id}</td>
                          <td>{order.customer}</td>
                          <td>{order.items.map(item => item.name).join(", ")}</td>
                          <td className="amount">{money(order.total)}</td>
                          <td>
                            <span className={`status ${statusClass(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="demo-note">
                  Sample preview data — backend integration will connect real orders.
                </p>
              </div>

              <div className="panel stock-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Inventory Overview</h3>
                    <p>Monitor your stock levels</p>
                  </div>
                  <Package size={20} className="muted-icon" />
                </div>

                <div className="stock-empty">
                  <div className="stock-empty-icon"><Package size={27} /></div>
                  <strong>No inventory data yet</strong>
                  <p>Add products to start tracking your stock.</p>
                  <button
                    className="outline-button"
                    onClick={() => openPage("Products")}
                  >
                    Manage Products
                  </button>
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel quick-panel">
                <h3>Quick Actions</h3>
                <p>Common tasks for your store</p>
                <div className="quick-actions">
                  <button onClick={() => openPage("Products")}>
                    <Package /><span>Add Product</span><ArrowUpRight />
                  </button>
                  <button onClick={() => openPage("Orders")}>
                    <ShoppingBag /><span>Manage Orders</span><ArrowUpRight />
                  </button>
                  <button onClick={() => openPage("Customers")}>
                    <Users /><span>View Customers</span><ArrowUpRight />
                  </button>
                </div>
              </div>

              <div className="panel delivery-panel">
                <div className="delivery-icon"><Truck /></div>
                <div>
                  <h3>Delivery Settings</h3>
                  <p>Dhaka: ৳70 · Outside Dhaka: ৳150</p>
                  <span>Current storefront delivery rates</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ORDERS MANAGEMENT */}
        {active === "Orders" && (
          <section className="orders-page">
            <div className="orders-welcome">
              <div>
                <span className="welcome-tag">ORDER MANAGEMENT</span>
                <h2>Manage Customer Orders</h2>
                <p>Review customer purchases and manage their order progress.</p>
              </div>
              <div className="orders-total-badge">
                <ShoppingBag size={19} />
                {orders.length} Total Orders
              </div>
            </div>

            <div className="order-summary-cards">
              {[
                { label: "All Orders", value: orders.length, icon: ClipboardList },
                { label: "Pending", value: pendingCount, icon: Clock },
                { label: "Confirmed", value: orders.filter(o => o.status === "Confirmed").length, icon: CheckCircle },
                { label: "Completed", value: completedCount, icon: Truck }
              ].map(card => {
                const Icon = card.icon;
                return (
                  <div className="order-summary-card" key={card.label}>
                    <div>
                      <span>{card.label}</span>
                      <strong>{card.value}</strong>
                    </div>
                    <Icon size={23} />
                  </div>
                );
              })}
            </div>

            <div className="panel order-management-panel">
              <div className="order-toolbar">
                <div>
                  <h3>All Orders</h3>
                  <p>Search, review and update customer orders.</p>
                </div>

                <label className="order-search">
                  <Search size={17} />
                  <input
                    type="search"
                    placeholder="Search order, customer or phone..."
                    value={orderSearch}
                    onChange={event => setOrderSearch(event.target.value)}
                  />
                </label>
              </div>

              <div className="order-filter-tabs">
                {["All", "Pending", "Confirmed", "Completed", "Delivered", "Cancelled"].map(filter => (
                  <button
                    key={filter}
                    className={orderFilter === filter ? "active" : ""}
                    onClick={() => setOrderFilter(filter)}
                  >
                    {filter}
                    <span>
                      {filter === "All"
                        ? orders.length
                        : orders.filter(order => order.status === filter).length}
                    </span>
                  </button>
                ))}
              </div>

              <div className="table-scroll">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>ORDER DETAILS</th>
                      <th>CUSTOMER</th>
                      <th>ORDER DATE</th>
                      <th>TOTAL</th>
                      <th>STATUS</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td>
                          <strong className="order-id">#{order.id}</strong>
                          <span className="table-subtext">
                            {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
                          </span>
                        </td>
                        <td>
                          <strong>{order.customer}</strong>
                          <span className="table-subtext">{order.phone}</span>
                        </td>
                        <td>{order.date}</td>
                        <td className="amount">{money(order.total)}</td>
                        <td>
                          <span className={`status ${statusClass(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className="view-order-button"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye size={16} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredOrders.length === 0 && (
                  <div className="orders-empty">
                    <ShoppingBag size={35} />
                    <h3>No matching orders</h3>
                    <p>Try another search or order status filter.</p>
                    <button
                      className="outline-button"
                      onClick={() => {
                        setOrderFilter("All");
                        setOrderSearch("");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </div>

            <p className="demo-note">
              These are demonstration orders. Real customer orders will appear here after backend integration.
            </p>
          </section>
        )}

        {/* OTHER SECTIONS */}
        {!["Dashboard", "Orders"].includes(active) && (
          <section className="placeholder-page">
            <div className="placeholder-icon">
              <AlertTriangle size={30} />
            </div>
            <h2>{active}</h2>
            <p>This section will be built in the next development step.</p>
            <button
              className="primary-button"
              onClick={() => openPage("Dashboard")}
            >
              Back to Dashboard
            </button>
          </section>
        )}

        <footer className="admin-footer">
          © 2026 Gorgeous & Beautiful. All rights reserved.
        </footer>
      </main>

      {/* CUSTOMER ORDER RECEIPT / DETAILS */}
      {selectedOrder && (
        <div
          className="order-detail-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-detail-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="order-detail-header no-print">
              <div>
                <span className="welcome-tag">CUSTOMER ORDER</span>
                <h2>Order #{selectedOrder.id}</h2>
                <p>Review the receipt and manage this order.</p>
              </div>
              <button
                className="detail-close-button"
                onClick={() => setSelectedOrder(null)}
              >
                <X />
              </button>
            </div>

            <div className="receipt-content">
              <div className="receipt-brand">
                <div className="brand-logo">G&B</div>
                <div>
                  <h2>Gorgeous & Beautiful</h2>
                  <span>BEAUTY • CARE • CONFIDENCE</span>
                </div>
              </div>

              <div className="receipt-title">
                <h3>ORDER RECEIPT</h3>
                <span className={`status ${statusClass(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </span>
              </div>

              <div className="receipt-meta">
                <div>
                  <span>Order Number</span>
                  <strong>#{selectedOrder.id}</strong>
                </div>
                <div>
                  <span>Order Date</span>
                  <strong>{selectedOrder.date}</strong>
                </div>
                <div>
                  <span>Payment Method</span>
                  <strong>{selectedOrder.payment}</strong>
                </div>
              </div>

              <div className="receipt-customer-section">
                <div>
                  <h4><Users size={16} /> CUSTOMER DETAILS</h4>
                  <strong>{selectedOrder.customer}</strong>
                  <p><Phone size={14} /> {selectedOrder.phone}</p>
                </div>
                <div>
                  <h4><MapPin size={16} /> DELIVERY ADDRESS</h4>
                  <p>{selectedOrder.address}</p>
                  <span>{selectedOrder.area}</span>
                </div>
              </div>

              <div className="receipt-items">
                <h4>ORDERED PRODUCTS</h4>
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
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
                  <span>Delivery Charge ({selectedOrder.area})</span>
                  <strong>{money(selectedOrder.delivery)}</strong>
                </div>
                <div className="receipt-grand-total">
                  <span>Total Payable</span>
                  <strong>{money(selectedOrder.total)}</strong>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="receipt-notes">
                  <strong>Customer Notes</strong>
                  <p>{selectedOrder.notes}</p>
                </div>
              )}

              <div className="receipt-thanks">
                Thank you for shopping with Gorgeous & Beautiful!
              </div>
            </div>

            <div className="order-detail-actions no-print">
              <button className="outline-button" onClick={printReceipt}>
                <Printer size={17} /> Print Receipt
              </button>

              <div className="status-action-group">
                {selectedOrder.status === "Pending" && (
                  <button
                    className="confirm-order-button"
                    onClick={() => updateOrderStatus(selectedOrder.id, "Confirmed")}
                  >
                    <CheckCircle size={17} /> Confirm Order
                  </button>
                )}

                {selectedOrder.status === "Confirmed" && (
                  <button
                    className="confirm-order-button"
                    onClick={() => updateOrderStatus(selectedOrder.id, "Completed")}
                  >
                    <CheckCircle size={17} /> Mark Completed
                  </button>
                )}

                {(selectedOrder.status === "Pending" ||
                  selectedOrder.status === "Confirmed") && (
                  <button
                    className="cancel-order-button"
                    onClick={() => updateOrderStatus(selectedOrder.id, "Cancelled")}
                  >
                    <Ban size={17} /> Cancel Order
                  </button>
                )}

                {selectedOrder.status === "Completed" && (
                  <button
                    className="confirm-order-button"
                    onClick={() => updateOrderStatus(selectedOrder.id, "Delivered")}
                  >
                    <Truck size={17} /> Mark Delivered
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
