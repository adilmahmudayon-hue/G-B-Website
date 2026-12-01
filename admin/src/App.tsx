import ProductManagement from "./ProductManagement";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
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
  Eye,
  Printer,
  Phone,
  MapPin,
  ClipboardList,
  Ban,
  Save,
  ArrowUpRight,
  KeyRound,
  UserRound,
  Code2,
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
  dbId: string;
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



const money = (amount: number) =>
  `৳${amount.toLocaleString("en-BD")}`;

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Orders", icon: ShoppingBag },
  { name: "Products", icon: Package },
  { name: "Customers", icon: Users },
  { name: "Sales Reports", icon: ChartNoAxesCombined },
  { name: "Store Settings", icon: Settings },
];

function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
  const loadOrders = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to load orders:", error.message);
      return;
    }

    const loadedOrders: Order[] = (data ?? []).map((row: any) => ({
      dbId: row.id,
      id: row.order_number || row.id,
      customer: row.customer_name || "",
      phone: row.phone || "",
      address: row.address || "",
      area: row.area === "Dhaka" ? "Dhaka" : "Outside Dhaka",
      items: (row.order_items ?? []).map((item: any) => ({
        name: item.product_name || "",
        quantity: Number(item.quantity || 0),
        price: Number(item.unit_price || 0),
      })),
      subtotal: Number(row.subtotal || 0),
      delivery: Number(row.delivery_charge || 0),
      total: Number(row.total || 0),
      status: (
        String(row.order_status || "pending").charAt(0).toUpperCase() +
        String(row.order_status || "pending").slice(1)
      ) as OrderStatus,
      payment: row.payment_method || "",
      date: row.created_at || "",
      notes: row.customer_note || "",
    }));

    setOrders(loadedOrders);
  };

  void loadOrders();
}, []);
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // ADMIN PROFILE
const [adminEmail, setAdminEmail] = useState("");
const [adminName, setAdminName] = useState("Administrator");

// DEVELOPER CONTACT
const [developerName, setDeveloperName] = useState("");
const [developerPhone, setDeveloperPhone] = useState("");
const [developerEmail, setDeveloperEmail] = useState("");
const [developerWebsite, setDeveloperWebsite] = useState("");

const [profileSaved, setProfileSaved] = useState(false);
const [profileLoading, setProfileLoading] = useState(true);
const [profileSaving, setProfileSaving] = useState(false);
const [profileError, setProfileError] = useState("");

// PASSWORD MANAGEMENT
const [currentPassword, setCurrentPassword] = useState("");
const [newPassword, setNewPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");

const [passwordMessage, setPasswordMessage] = useState("");
const [passwordBusy, setPasswordBusy] = useState(false);

// LOAD ADMIN PROFILE AND DEVELOPER SETTINGS FROM SUPABASE
useEffect(() => {
  const loadAdminSettings = async () => {
    setProfileLoading(true);
    setProfileError("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      console.error(
        "Could not identify admin:",
        authError?.message
      );

      setProfileError("Could not identify the signed-in admin.");
      setProfileLoading(false);
      return;
    }

    setAdminEmail(authData.user.email || "");

    const { data, error } = await supabase
      .from("admin_settings")
      .select("*")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (error) {
      console.error("Failed to load admin settings:", error.message);
      setProfileError(
        "Could not load settings from the database: " + error.message
      );
      setProfileLoading(false);
      return;
    }

    if (data) {
      setAdminName(data.admin_display_name || "Administrator");
      setDeveloperName(data.developer_name || "");
      setDeveloperPhone(data.developer_phone || "");
      setDeveloperEmail(data.developer_email || "");
      setDeveloperWebsite(data.developer_website || "");
    }

    setProfileLoading(false);
  };

  void loadAdminSettings();
}, []);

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

async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
) {
  const order = orders.find((item) => item.id === orderId);

  if (!order) return;

  const { error } = await supabase
    .from("orders")
    .update({ order_status: status.toLowerCase() })
    .eq("id", order.dbId);

 if (error) {
  console.error("Failed to update order:", error.message);
  return;
}

  setOrders((currentOrders) =>
    currentOrders.map((item) =>
      item.id === orderId ? { ...item, status } : item
    )
  );

  setSelectedOrder((currentOrder) =>
    currentOrder?.id === orderId
      ? { ...currentOrder, status }
      : currentOrder
  );
}

 

async function saveAdminAndDeveloperInfo() {
  setProfileSaving(true);
  setProfileSaved(false);
  setProfileError("");

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    setProfileError("Your admin session could not be verified.");
    setProfileSaving(false);
    return;
  }

  const { error } = await supabase
    .from("admin_settings")
    .upsert(
      {
        user_id: authData.user.id,
        admin_display_name: adminName.trim(),
        developer_name: developerName.trim(),
        developer_phone: developerPhone.trim(),
        developer_email: developerEmail.trim(),
        developer_website: developerWebsite.trim(),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id",
      }
    );

  if (error) {
    console.error("Failed to save admin settings:", error.message);
    setProfileError("Could not save settings: " + error.message);
    setProfileSaving(false);
    return;
  }

  setProfileSaved(true);
  setProfileSaving(false);

  window.setTimeout(() => {
    setProfileSaved(false);
  }, 3000);
}

async function changeAdminPassword() {
  setPasswordMessage("");

  if (!adminEmail) {
    setPasswordMessage(
      "Could not identify the signed-in admin email."
    );
    return;
  }

  if (newPassword.length < 8) {
    setPasswordMessage(
      "Use a new password with at least 8 characters."
    );
    return;
  }

  if (newPassword !== confirmPassword) {
    setPasswordMessage(
      "The new password and confirmation do not match."
    );
    return;
  }

  setPasswordBusy(true);

  const { error: signInError } =
    await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: currentPassword,
    });

  if (signInError) {
    setPasswordMessage("Current password is incorrect.");
    setPasswordBusy(false);
    return;
  }

  const { error: updateError } =
    await supabase.auth.updateUser({
      password: newPassword,
    });

  if (updateError) {
    setPasswordMessage(updateError.message);
  } else {
    setPasswordMessage(
      "Admin password updated successfully."
    );

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  setPasswordBusy(false);
}

  function openPage(page: string) {
    setActivePage(page);
    setSidebarOpen(false);
  }

  function printReceipt() {
    window.print();
  }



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
  <img
    className="gb-logo"
    src="/gb-logo.webp"
    alt="Gorgeous & Beautiful logo"
  />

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
  <button
    className="sidebar-profile sidebar-profile-button"
    onClick={() => openPage("Store Settings")}
    type="button"
  >
    <div className="profile-avatar">
      {adminName.trim().charAt(0).toUpperCase() || "A"}
    </div>

    <div>
      <strong>{adminName || "Administrator"}</strong>
      <span>Admin Profile · Settings</span>
    </div>
  </button>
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

           <button
  className="topbar-user topbar-user-button"
  type="button"
  onClick={() => openPage("Store Settings")}
  aria-label="Open admin profile and store settings"
>
  <div className="profile-avatar">
    {adminName.trim().charAt(0).toUpperCase() || "A"}
  </div>

  <div className="topbar-user-info">
    <strong>{adminName || "Admin"}</strong>
    <span>Admin Profile</span>
  </div>
</button>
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
  type="button"
  onClick={() => void saveAdminAndDeveloperInfo()}
  disabled={profileSaving || profileLoading}
>
  <Save size={17} />
  {profileSaving ? "Saving..." : "Save Profile & Developer Details"}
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

         {/* STORE SETTINGS */}
{activePage === "Store Settings" && (
  <section className="placeholder-page store-settings-page">

    <div className="page-heading">
      <div>
        <p className="eyebrow">ADMIN & DEVELOPER</p>
        <h1>Store Settings</h1>
        <p className="page-subtitle">
          Manage admin account details and developer contact information.
        </p>
      </div>
    </div>

    {/* ADMIN PROFILE */}
    <section className="admin-panel settings-form-panel">

      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <UserRound size={21} />
        </div>

        <div>
          <h2>Admin Profile</h2>
          <p>Basic information for the signed-in administrator.</p>
        </div>
      </div>

      <div className="settings-fields-grid">

        <div className="settings-field">
          <label htmlFor="admin-display-name">
            Admin display name
          </label>

          <input
            id="admin-display-name"
            value={adminName}
            onChange={(event) =>
              setAdminName(event.target.value)
            }
            placeholder="Administrator"
          />
        </div>

        <div className="settings-field">
          <label htmlFor="admin-account-email">
            Admin account email
          </label>

          <input
            id="admin-account-email"
            value={adminEmail}
            readOnly
            type="email"
          />

          <small>
            This email is managed by Supabase Authentication.
          </small>
        </div>

      </div>

      <div className="settings-form-actions">
        <button
          className="primary-button"
          type="button"
          onClick={saveAdminAndDeveloperInfo}
        >
          <Save size={17} />
          Save Profile & Developer Details
        </button>

   {profileLoading && (
  <span>Loading settings from database...</span>
)}

{profileSaved && (
  <span className="settings-inline-success">
    <CheckCircle size={16} />
    Saved successfully to database
  </span>
)}

{profileError && (
  <span className="settings-inline-error">
    {profileError}
  </span>
)}
      </div>

    </section>

    {/* PASSWORD MANAGEMENT */}
    <section className="admin-panel settings-form-panel">

      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <KeyRound size={21} />
        </div>

        <div>
          <h2>Change Admin Password</h2>
          <p>
            Update the password for your authenticated Supabase account.
          </p>
        </div>
      </div>

      <div className="settings-fields-grid">

        <div className="settings-field">
          <label htmlFor="admin-current-password">
            Current password
          </label>

          <input
            id="admin-current-password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) =>
              setCurrentPassword(event.target.value)
            }
          />
        </div>

        <div className="settings-field">
          <label htmlFor="admin-new-password">
            New password
          </label>

          <input
            id="admin-new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) =>
              setNewPassword(event.target.value)
            }
          />
        </div>

        <div className="settings-field">
          <label htmlFor="admin-confirm-password">
            Confirm new password
          </label>

          <input
            id="admin-confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
          />
        </div>

      </div>

      <div className="settings-form-actions">
        <button
          className="primary-button"
          type="button"
          onClick={() => void changeAdminPassword()}
          disabled={passwordBusy}
        >
          <KeyRound size={17} />
          {passwordBusy ? "Updating..." : "Update Password"}
        </button>

        {passwordMessage && (
          <span
            className={
              passwordMessage.includes("successfully")
                ? "settings-inline-success"
                : "settings-inline-error"
            }
          >
            {passwordMessage}
          </span>
        )}
      </div>

    </section>

    {/* DEVELOPER CONTACT */}
    <section className="admin-panel settings-form-panel">

      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <Code2 size={21} />
        </div>

        <div>
          <h2>Developer Contact</h2>
          <p>
            Contact information for the website developer and technical support.
          </p>
        </div>
      </div>

      <div className="settings-fields-grid">

        <div className="settings-field">
          <label htmlFor="developer-name">
            Developer name
          </label>

          <input
            id="developer-name"
            value={developerName}
            onChange={(event) =>
              setDeveloperName(event.target.value)
            }
            placeholder="Your name"
          />
        </div>

        <div className="settings-field">
          <label htmlFor="developer-phone">
            Contact phone / WhatsApp
          </label>

          <input
            id="developer-phone"
            value={developerPhone}
            onChange={(event) =>
              setDeveloperPhone(event.target.value)
            }
            placeholder="Your phone or WhatsApp"
          />
        </div>

        <div className="settings-field">
          <label htmlFor="developer-email">
            Developer email
          </label>

          <input
            id="developer-email"
            type="email"
            value={developerEmail}
            onChange={(event) =>
              setDeveloperEmail(event.target.value)
            }
            placeholder="Your email address"
          />
        </div>

        <div className="settings-field">
          <label htmlFor="developer-website">
            Portfolio / website (optional)
          </label>

          <input
            id="developer-website"
            value={developerWebsite}
            onChange={(event) =>
              setDeveloperWebsite(event.target.value)
            }
            placeholder="https://..."
          />
        </div>

      </div>

 <p className="settings-note">
  Admin and developer contact details are securely saved in the
  Supabase database. Do not enter or store passwords in these
  profile fields.
</p>

    </section>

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

            <div className="receipt-brand">
  <img
    className="gb-logo receipt-logo"
    src="/gb-logo.webp"
    alt="Gorgeous & Beautiful logo"
  />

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
