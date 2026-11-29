import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  Truck,
  ShieldCheck,
  Headphones,
  Plus,
  Minus,
  Trash2,
  Phone,
  Mail,
  MessageCircle,
  CheckCircle,
  Printer,
} from "lucide-react";

import { categories, type Product } from "./data/products";
import { supabase } from "./lib/supabase";
import "./App.css";

type CartItem = {
  product: Product;
  quantity: number;
};

type CustomerDetails = {
  name: string;
  phone: string;
  address: string;
  area: "dhaka" | "outside";
  notes: string;
};

type PlacedOrder = {
  orderId: string;
  customer: CustomerDetails;
  items: CartItem[];
  subtotal: number;
  delivery: number;
  total: number;
  createdAt: string;
  paymentMethod: string;
};

const initialCustomer: CustomerDetails = {
  name: "",
  phone: "",
  address: "",
  area: "dhaka",
  notes: "",
};

const money = (amount: number) =>
  `৳${amount.toLocaleString("en-BD")}`;

function App() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeSegment, setActiveSegment] = useState("all");
  const [search, setSearch] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
const [loadingProducts, setLoadingProducts] = useState(true);
const [productLoadError, setProductLoadError] = useState("");
useEffect(() => {
  async function fetchProducts() {
    setLoadingProducts(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Could not load storefront products:", error.message);
      setProductLoadError("Products could not be loaded. Please try again.");
      setLoadingProducts(false);
      return;
    }

    const loadedProducts: Product[] = (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      segment: item.segment,
      price: Number(item.price),
      oldPrice:
        item.old_price == null ? undefined : Number(item.old_price),
      image: item.image || item.images?.[0] || "",
      images: item.images || [],
      description: item.description || "",
    }));

    setProducts(loadedProducts);
    setProductLoadError("");
    setLoadingProducts(false);
  }

  void fetchProducts();
}, []);

const heroProducts = useMemo(
  () => products.slice(0, 4),
  [products]
);

useEffect(() => {
  if (heroProducts.length <= 1) return;

  const interval = window.setInterval(() => {
    setHeroIndex((current) => (current + 1) % heroProducts.length);
  }, 3500);

  return () => window.clearInterval(interval);
}, [heroProducts.length]);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("gb-cart") || "[]");
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderReceipt, setOrderReceipt] = useState<PlacedOrder | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");
const [trackingPhone, setTrackingPhone] = useState("");
const [trackingResult, setTrackingResult] = useState<any>(null);
const [trackingError, setTrackingError] = useState("");
const [trackingLoading, setTrackingLoading] = useState(false);

async function trackOrder() {
  setTrackingError("");
  setTrackingResult(null);

  if (!trackingNumber.trim() || !trackingPhone.trim()) {
    setTrackingError("Please enter your order number and phone number.");
    return;
  }

  setTrackingLoading(true);

  const { data, error } = await supabase.rpc("track_storefront_order", {
    p_order_number: trackingNumber.trim(),
    p_phone: trackingPhone.trim(),
  });

  setTrackingLoading(false);

  if (error) {
    console.error("Order tracking error:", error.message);
    setTrackingError("Could not track your order. Please try again.");
    return;
  }

  if (!data || !data.order) {
    setTrackingError(
      "No matching order found. Check your order number and phone number."
    );
    return;
  }

  setTrackingResult(data);
}

  const [customer, setCustomer] =
    useState<CustomerDetails>(initialCustomer);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);

 const [selectedProduct, setSelectedProduct] =
  useState<Product | null>(null);

const [quantity, setQuantity] = useState(1);
const [selectedImageIndex, setSelectedImageIndex] = useState(0);

const selectedProductImages = selectedProduct
  ? selectedProduct.images && selectedProduct.images.length > 0
    ? selectedProduct.images
    : selectedProduct.image
      ? [selectedProduct.image]
      : []
  : [];

useEffect(() => {
  if (selectedProductImages.length <= 1) return;

  const interval = window.setInterval(() => {
    setSelectedImageIndex((current) =>
      (current + 1) % selectedProductImages.length
    );
  }, 3000);

  return () => window.clearInterval(interval);
}, [selectedProduct?.id, selectedProductImages.length]);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartSubtotal = cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  const deliveryFee = customer.area === "dhaka" ? 70 : 150;
  const finalTotal = cartSubtotal + deliveryFee;

  const hasMissingPrices = cartItems.some(
    (item) => item.product.price <= 0
  );

  const selectedCategory = categories.find(
    (category) => category.id === activeCategory
  );

  const visibleProducts = products.filter((product) => {
  const productCategory = String(product.category).toLowerCase().trim();

  const matchesCategory =
    activeCategory === "all" ||
    productCategory === activeCategory.toLowerCase();

  const matchesSegment =
    activeSegment === "all" ||
    String(product.segment).toLowerCase().trim() ===
      activeSegment.toLowerCase();

  const searchText = search.toLowerCase().trim();

  const matchesSearch =
    product.name.toLowerCase().includes(searchText);

  return matchesCategory && matchesSegment && matchesSearch;
});


  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem("gb-cart", JSON.stringify(items));
  };

  const addToCart = (product: Product, amount = 1) => {
    const existing = cartItems.find(
      (item) => item.product.id === product.id
    );

    let updated: CartItem[];

    if (existing) {
      updated = cartItems.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + amount }
          : item
      );
    } else {
      updated = [...cartItems, { product, quantity: amount }];
    }

    saveCart(updated);
  };

  const changeCartQuantity = (productId: string, amount: number) => {
    const updated = cartItems
      .map((item) =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity + amount }
          : item
      )
      .filter((item) => item.quantity > 0);

    saveCart(updated);
  };

  const removeFromCart = (productId: string) => {
    saveCart(
      cartItems.filter((item) => item.product.id !== productId)
    );
  };

  const changeCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    setActiveSegment("all");
    setMobileMenu(false);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  const updateCustomer = (
    field: keyof CustomerDetails,
    value: string
  ) => {
    setCustomer((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const placeOrder = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (isSubmittingOrder) return;

  if (cartItems.length === 0) {
    alert("Your shopping bag is empty.");
    return;
  }

  const cleanPhone = customer.phone.replace(/[\s-]/g, "");
  const phonePattern = /^(\+8801|8801|01)[3-9]\d{8}$/;

  if (!phonePattern.test(cleanPhone)) {
    alert("Please enter a valid Bangladeshi mobile number.");
    return;
  }

  if (!customer.name.trim() || !customer.address.trim()) {
    alert("Please enter your name and delivery address.");
    return;
  }

  setIsSubmittingOrder(true);

  try {
    const { data, error } = await supabase.rpc(
      "place_storefront_order",
      {
        p_customer_name: customer.name.trim(),
        p_phone: cleanPhone,
        p_address: customer.address.trim(),
        p_area:
          customer.area === "dhaka"
            ? "Inside Dhaka"
            : "Outside Dhaka",
        p_customer_note: customer.notes.trim(),
        p_items: cartItems.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      }
    );

    if (error) {
      console.error("Checkout error:", error);
      alert(error.message || "Could not place your order. Please try again.");
      return;
    }

    const savedOrder = Array.isArray(data) ? data[0] : data;

    if (!savedOrder) {
      alert("Order was not returned. Please try again.");
      return;
    }

    const order: PlacedOrder = {
      orderId: savedOrder.order_number,
      customer: {
        ...customer,
        name: customer.name.trim(),
        phone: cleanPhone,
        address: customer.address.trim(),
        notes: customer.notes.trim(),
      },
      items: [...cartItems],
      subtotal: Number(savedOrder.subtotal),
      delivery: Number(savedOrder.delivery_charge),
      total: Number(savedOrder.total),
      createdAt: new Date().toLocaleString("en-BD"),
      paymentMethod: "Cash on Delivery",
    };

    setOrderReceipt(order);
    setCheckoutOpen(false);
    setCartOpen(false);
    saveCart([]);
    setCustomer(initialCustomer);
    setSelectedProduct(null);
  } catch (error) {
    console.error("Unexpected checkout error:", error);
    alert("Something went wrong while placing your order.");
  } finally {
    setIsSubmittingOrder(false);
  }
};

  const openCheckout = () => {
    if (cartItems.length === 0) return;
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const closeAllOverlays = () => {
    setCheckoutOpen(false);
    setOrderReceipt(null);
    setSelectedProduct(null);
  };

  return (
    <div className="website">
      <div className="announcement">
        <Sparkles size={15} />
        <span>Discover your beauty with Gorgeous & Beautiful</span>
        <Sparkles size={15} />
      </div>

      <header className="header">
        <div className="header-inner">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>

          <a className="brand" href="#">
            <span className="brand-symbol">G&B</span>
            <span className="brand-name">
              GORGEOUS <span>&</span> BEAUTIFUL
              <small>BEAUTY • CARE • CONFIDENCE</small>
            </span>
          </a>

          <nav className={`navigation ${mobileMenu ? "navigation-open" : ""}`}>
          <button
  onClick={() => {
    changeCategory("all");
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  }}
>
  Home
</button>

<button
  onClick={() => {
    changeCategory("cosmetics");
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  }}
>
  Cosmetics
</button>

<button
  onClick={() => {
    changeCategory("skincare");
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  }}
>
  Skincare
</button>
            <a href="#our-story" onClick={() => setMobileMenu(false)}>
              Our Story
            </a>
            <a href="#contact" onClick={() => setMobileMenu(false)}>
              Contact
            </a>
          </nav>

          <div className="header-actions">
            <label className="search-box">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search products..."
                value={search}
               onChange={(event) => setSearch(event.target.value)}
onKeyDown={(event) => {
  if (event.key === "Enter") {
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  }
}}
              />
            </label>

            <button
              className="icon-button wishlist-header"
              aria-label="Wishlist"
              onClick={() =>
                document
                  .getElementById("products")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <Heart size={21} />
              {wishlist.length > 0 && (
                <span className="action-count">{wishlist.length}</span>
              )}
            </button>

            <button
              className="icon-button cart-button"
              aria-label="Shopping bag"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={21} />
              <span className="action-count">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* SHOPPING CART */}
      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <div
            className="cart-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cart-header">
              <div>
                <span className="cart-eyebrow">YOUR SELECTION</span>
                <h2>Shopping Bag</h2>
                <p>{cartCount} item(s) in your bag</p>
              </div>

              <button
                className="cart-close"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
              >
                <X />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="cart-empty">
                <ShoppingBag size={48} />
                <h3>Your bag is empty</h3>
                <p>Discover something beautiful for yourself.</p>
                <button onClick={() => setCartOpen(false)}>
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cartItems.map((item) => (
                    <div className="cart-item" key={item.product.id}>
                      <img
  src={item.product.images?.[0] || item.product.image}
  alt={item.product.name}
/>

                      <div className="cart-item-details">
                        <h3>{item.product.name}</h3>
                        <p className="cart-item-price">
                          {item.product.price > 0
                            ? money(item.product.price)
                            : "Price coming soon"}
                        </p>

                        <div className="cart-item-actions">
                          <div className="cart-quantity">
                            <button
                              onClick={() =>
                                changeCartQuantity(item.product.id, -1)
                              }
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              onClick={() =>
                                changeCartQuantity(item.product.id, 1)
                              }
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            className="cart-remove"
                            onClick={() => removeFromCart(item.product.id)}
                          >
                            <Trash2 size={15} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="cart-subtotal">
                    <span>Subtotal</span>
                    <strong>{money(cartSubtotal)}</strong>
                  </div>

                  <p>Delivery charges are calculated at checkout.</p>

                  {hasMissingPrices && (
                    <p className="cart-price-note">
                      Some product prices are not available yet. This is
                      currently a test checkout.
                    </p>
                  )}

                  <button
                    className="cart-checkout-button"
                    onClick={openCheckout}
                  >
                    Proceed to Checkout <ArrowRight size={17} />
                  </button>

                  <button
                    className="cart-continue-button"
                    onClick={() => setCartOpen(false)}
                  >
                    Continue Shopping
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">YOUR BEAUTY, YOUR WAY</span>
            <h1>
              Feel Gorgeous.
              <br />
              <span>Be Beautiful.</span>
            </h1>
            <p>
              Discover beauty and care essentials that celebrate your
              individuality. Because confidence is your most beautiful look.
            </p>
            <a className="primary-button" href="#products">
              Explore Our Collection <ArrowRight size={18} />
            </a>
            <div className="hero-note">
              <Sparkles size={17} />
              <span>Beauty made for you</span>
            </div>
          </div>

         <div className="hero-image">
  <div className="hero-image-frame">
    {heroProducts.length > 0 && (
      <img
        key={heroProducts[heroIndex]?.id}
        src={
  heroProducts[heroIndex]?.images?.[0] ||
  heroProducts[heroIndex]?.image
}
        alt={heroProducts[heroIndex]?.name || "G&B beauty product"}
        className="hero-slide-image"
      />
    )}

    {heroProducts.length > 1 && (
      <>
        <button
          className="hero-slide-arrow hero-slide-prev"
          onClick={() =>
            setHeroIndex((current) =>
              (current - 1 + heroProducts.length) % heroProducts.length
            )
          }
          aria-label="Previous product"
        >
          ‹
        </button>

        <button
          className="hero-slide-arrow hero-slide-next"
          onClick={() =>
            setHeroIndex((current) =>
              (current + 1) % heroProducts.length
            )
          }
          aria-label="Next product"
        >
          ›
        </button>

        <div className="hero-slide-dots">
          {heroProducts.map((product, index) => (
            <button
              key={product.id}
              className={heroIndex === index ? "active" : ""}
              onClick={() => setHeroIndex(index)}
              aria-label={`Show ${product.name}`}
            />
          ))}
        </div>
      </>
    )}
  </div>

  <div className="hero-sticker">
    <span>G&B</span>
    <small>BE YOUR OWN KIND OF BEAUTIFUL</small>
  </div>
</div>

          <div className="hero-decoration hero-decoration-one" />
          <div className="hero-decoration hero-decoration-two" />
        </section>

        {/* BENEFITS */}
        <section className="benefits">
          <div className="benefit">
            <Truck />
            <div>
              <strong>Delivery Across Bangladesh</strong>
              <span>We bring beauty to your doorstep</span>
            </div>
          </div>

          <div className="benefit">
            <ShieldCheck />
            <div>
              <strong>Quality Products</strong>
              <span>Beauty and care essentials</span>
            </div>
          </div>

          <div className="benefit">
            <Headphones />
            <div>
              <strong>Customer Support</strong>
              <span>We're here to help you</span>
            </div>
          </div>
        </section>

        {/* PRODUCTS */}
        <section className="collection-section" id="products">
          <div className="section-heading">
            <span className="eyebrow">THE G&B COLLECTION</span>
            <h2>Find Your Beauty Essentials</h2>
            <p>
              Explore our collection of beauty and personal care products.
            </p>
          </div>

          <div className="category-tabs">
            <button
              className={activeCategory === "all" ? "active" : ""}
              onClick={() => changeCategory("all")}
            >
              All Products
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                className={activeCategory === category.id ? "active" : ""}
                onClick={() => changeCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>

          {selectedCategory && (
            <div className="segment-tabs">
              <button
                className={activeSegment === "all" ? "active" : ""}
                onClick={() => setActiveSegment("all")}
              >
                All
              </button>

              {selectedCategory.segments.map((segment) => (
                <button
                  key={segment.id}
                  className={activeSegment === segment.id ? "active" : ""}
                  onClick={() => setActiveSegment(segment.id)}
                >
                  {segment.name}
                </button>
              ))}
            </div>
          )}

          {loadingProducts && (
  <p className="empty-products">Loading products...</p>
)}

{productLoadError && (
  <p className="empty-products">{productLoadError}</p>
)}

          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article
                className="product-card"
                key={product.id}
               onClick={() => {
  setSelectedProduct(product);
  setQuantity(1);
  setSelectedImageIndex(0);
}}
              >
                <div className="product-image-wrap">
                  <img
  src={product.images?.[0] || product.image}
  alt={product.name}
/>

                  {product.featured && (
                    <span className="product-tag">FEATURED</span>
                  )}

                  <button
                    className={`wishlist-button ${
                      wishlist.includes(product.id) ? "wishlisted" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    aria-label="Toggle wishlist"
                  >
                    <Heart
                      size={19}
                      fill={
                        wishlist.includes(product.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                  <button
                    className="quick-add"
                    onClick={(event) => {
                      event.stopPropagation();
                      addToCart(product);
                    }}
                  >
                    <ShoppingBag size={16} /> Add to Bag
                  </button>
                </div>

                <div className="product-info">
                  <span className="product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>
                  <p>{product.description}</p>

                  <div className="product-price">
                    {product.price > 0 ? (
                      <>
                        <strong>{money(product.price)}</strong>
                        {product.oldPrice && (
                          <del>{money(product.oldPrice)}</del>
                        )}
                      </>
                    ) : (
                      <span className="price-coming">Price coming soon</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {visibleProducts.length === 0 && (
            <div className="empty-products">
              <Search size={30} />
              <h3>No products found</h3>
              <p>Try another search or choose a different category.</p>
              <button
                className="primary-button"
                onClick={() => {
                  setSearch("");
                  changeCategory("all");
                }}
              >
                View All Products
              </button>
            </div>
          )}
        </section>


      
        {/* ORDER TRACKING */}
        <section className="order-tracking-section" id="track-order">
          <div className="order-tracking-container">
            <div className="order-tracking-heading">
              <span className="eyebrow">G&B ORDER CARE</span>
              <h2>Track Your Order</h2>
              
              <span>
                Enter your order number and phone number to check your
                latest order status.
              </span>
            </div>

            <form
              className="order-tracking-form"
              onSubmit={(event) => {
                event.preventDefault();
                void trackOrder();
              }}
            >
              <label>
                Order Number / অর্ডার নম্বর
                <input
                  type="text"
                  placeholder="Example: GB-1001"
                  value={trackingNumber}
                  onChange={(event) =>
                    setTrackingNumber(event.target.value)
                  }
                  required
                />
              </label>

              <label>
                Phone Number / ফোন নম্বর
                <input
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={trackingPhone}
                  onChange={(event) =>
                    setTrackingPhone(event.target.value)
                  }
                  required
                />
              </label>

              <button
                type="submit"
                className="order-tracking-button"
                disabled={trackingLoading}
              >
                {trackingLoading
                  ? "Checking Order..."
                  : "Track Order / খুঁজুন"}
                <Search size={18} />
              </button>
            </form>

            {trackingError && (
              <div className="order-tracking-error">
                {trackingError}
              </div>
            )}

            {trackingResult && (
              <div className="order-tracking-result">
                <div className="tracking-result-header">
                  <div>
                    <span>Order Number</span>
                    <h3>{trackingResult.order.order_number}</h3>
                  </div>

                  <span className="tracking-status">
                    {String(
                      trackingResult.order.order_status || "pending"
                    )
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (letter: string) =>
                        letter.toUpperCase()
                      )}
                  </span>
                </div>

                <div className="tracking-result-details">
                  <p>
                    <strong>Customer:</strong>{" "}
                    {trackingResult.order.customer_name}
                  </p>

                  <p>
                    <strong>Total:</strong>{" "}
                    {money(Number(trackingResult.order.total || 0))}
                  </p>

                  <p>
                    <strong>Payment:</strong>{" "}
                    {trackingResult.order.payment_status || "Pending"}
                  </p>
                </div>

                <div className="tracking-result-items">
                  <h4>Order Items</h4>

                  {(trackingResult.items || []).map(
                    (item: any, index: number) => (
                      <div
                        className="tracking-item-row"
                        key={`${item.product_name}-${index}`}
                      >
                        <span>
                          {item.product_name} × {item.quantity}
                        </span>

                        <strong>
                          {money(
                            Number(item.unit_price || 0) *
                              Number(item.quantity || 0)
                          )}
                        </strong>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </section>


        {/* OUR STORY */}
        <section className="story-section" id="our-story">
          <div className="story-decoration">
            <span>G&B</span>
          </div>

          <div className="story-content">
            <span className="eyebrow">A LITTLE ABOUT US</span>
            <h2>Beauty is more than a look. It's a feeling.</h2>
            <p>
              At Gorgeous & Beautiful, we believe that you are Gorgeous and
              you make the world beautiful. Our goal is to help you discover
              products that make your everyday beauty and self-care routine
              special.
            </p>
            <a href="#contact" className="text-link">
              Get in touch <ArrowRight size={17} />
            </a>
          </div>
        </section>

   
{/* CONTACT */}
<section className="contact-section" id="contact">
  <span className="eyebrow">WE ARE HERE FOR YOU</span>
  <h2>Let's Talk Beauty</h2>
  <p>
    Questions about products, orders or delivery? Contact our team directly.
  </p>

  <div className="contact-grid">
    <a href="tel:+8801707724260" className="contact-card">
      <span className="contact-icon"><Phone /></span>
      <h3>Call Us</h3>
      <p>Contact Gorgeous & Beautiful</p>
      <strong>+880 1707-724260</strong>
    </a>

    <a
      href="https://www.instagram.com/"
      target="_blank"
      rel="noreferrer"
      className="contact-card"
    >
      <span className="contact-icon instagram-icon">◎</span>
      <h3>Instagram</h3>
      <p>Discover beauty and lifestyle updates</p>
      <strong>Visit Our Instagram ↗</strong>
    </a>

    <a
      href="https://wa.me/8801707724260"
      target="_blank"
      rel="noreferrer"
      className="contact-card"
    >
      <span className="contact-icon"><MessageCircle /></span>
      <h3>WhatsApp</h3>
      <p>Chat with our team</p>
      <strong>+880 1707-724260</strong>
    </a>

    <a
      href="mailto:gorgeousbeautiful2017@gmail.com"
      className="contact-card"
    >
      <span className="contact-icon"><Mail /></span>
      <h3>Email Us</h3>
      <p>Contact the owner</p>
      <strong>gorgeousbeautiful2017@gmail.com</strong>
    </a>

    <div className="contact-card facebook-contact-card">
      <a
        href="https://www.facebook.com/Gorgeousandbeauti"
        target="_blank"
        rel="noreferrer"
        className="facebook-contact-link"
      >
        <span className="facebook-letter">f</span>
        <h3>Facebook</h3>
        <p>Follow Gorgeous & Beautiful</p>
        <strong>Visit Our Facebook Page ↗</strong>
      </a>

      <div className="facebook-qr-frame">
        <div className="qr-placeholder">
          <span className="facebook-qr-letter">f</span>
          <span>QR CODE</span>
          <small>IMAGE WILL BE ADDED LATER</small>
        </div>
      </div>

      <span className="facebook-qr-caption">
        Scan to visit our Facebook page
      </span>
    </div>
  </div>
</section>


        {/* PRODUCT DETAILS */}
        {selectedProduct && (
          <div
            className="product-modal"
            onClick={() => setSelectedProduct(null)}
          >
            <div
              className="product-modal-content"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="modal-close"
                onClick={() => setSelectedProduct(null)}
              >
                <X size={24} />
              </button>

             <div className="modal-product-gallery">
  <div className="modal-product-image">
    {selectedProductImages.length > 0 ? (
      <img
        key={`${selectedProduct.id}-${selectedImageIndex}`}
        src={selectedProductImages[selectedImageIndex]}
        alt={`${selectedProduct.name} - Photo ${selectedImageIndex + 1}`}
        className="gallery-main-image"
      />
    ) : (
      <div className="gallery-image-placeholder">
        Product image coming soon
      </div>
    )}

    {selectedProductImages.length > 1 && (
      <>
        <button
          type="button"
          className="gallery-arrow gallery-prev"
          onClick={() =>
            setSelectedImageIndex((current) =>
              (current - 1 + selectedProductImages.length) %
              selectedProductImages.length
            )
          }
          aria-label="Previous product photo"
        >
          ‹
        </button>

        <button
          type="button"
          className="gallery-arrow gallery-next"
          onClick={() =>
            setSelectedImageIndex((current) =>
              (current + 1) % selectedProductImages.length
            )
          }
          aria-label="Next product photo"
        >
          ›
        </button>

        <span className="gallery-counter">
          {selectedImageIndex + 1} / {selectedProductImages.length}
        </span>
      </>
    )}
  </div>

  {selectedProductImages.length > 1 && (
    <div className="gallery-thumbnails">
      {selectedProductImages.map((photo, index) => (
        <button
          type="button"
          key={`${selectedProduct.id}-photo-${index}`}
          className={`gallery-thumbnail ${
            selectedImageIndex === index ? "active" : ""
          }`}
          onClick={() => setSelectedImageIndex(index)}
          aria-label={`View product photo ${index + 1}`}
        >
          <img
            src={photo}
            alt={`${selectedProduct.name} thumbnail ${index + 1}`}
          />
        </button>
      ))}
    </div>
  )}
</div>

              <div className="modal-product-info">
                <span className="eyebrow">G&B COLLECTION</span>
                <h2>{selectedProduct.name}</h2>

                <p className="modal-category">
                  {selectedProduct.category} / {selectedProduct.segment}
                </p>

                <p>{selectedProduct.description}</p>

                <div className="modal-price">
                  {selectedProduct.price > 0
                    ? money(selectedProduct.price)
                    : "Price coming soon"}
                </div>

                <div className="quantity-control">
                  <span>Quantity</span>
                  <div>
                    <button
                      onClick={() =>
                        setQuantity((current) => Math.max(1, current - 1))
                      }
                    >
                      −
                    </button>
                    <strong>{quantity}</strong>
                    <button
                      onClick={() => setQuantity((current) => current + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  className="primary-button modal-add-button"
                  onClick={() => {
                    addToCart(selectedProduct, quantity);
                    setSelectedProduct(null);
                    setCartOpen(true);
                  }}
                >
                  <ShoppingBag size={18} />
                  Add to Bag
                </button>

                <p className="modal-delivery">
                  <Truck size={17} />
                  Delivery available across Bangladesh
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CHECKOUT */}
        {checkoutOpen && (
          <div
            className="checkout-overlay"
            onClick={() => setCheckoutOpen(false)}
          >
            <div
              className="checkout-box"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="checkout-close"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout"
              >
                <X />
              </button>

              <span className="eyebrow">GORGEOUS & BEAUTIFUL</span>
              <h2>Complete Your Order</h2>
              <p className="checkout-subtitle">
                Enter your delivery details below.
              </p>

              <form onSubmit={placeOrder}>
                <div className="checkout-form-grid">
                  <label>
                    Full Name *
                    <input
                      type="text"
                      placeholder="Your full name"
                      value={customer.name}
                      onChange={(event) =>
                        updateCustomer("name", event.target.value)
                      }
                      autoComplete="name"
                      required
                    />
                  </label>

                  <label>
                    Phone Number *
                    <input
                      type="tel"
                      placeholder="01XXXXXXXXX"
                      value={customer.phone}
                      onChange={(event) =>
                        updateCustomer("phone", event.target.value)
                      }
                      autoComplete="tel"
                      required
                    />
                  </label>
                </div>

                <label>
                  Full Delivery Address *
                  <textarea
                    placeholder="House, road, area, district..."
                    value={customer.address}
                    onChange={(event) =>
                      updateCustomer("address", event.target.value)
                    }
                    autoComplete="street-address"
                    rows={3}
                    required
                  />
                </label>

                <label>
                  Delivery Area *
                  <select
                    value={customer.area}
                    onChange={(event) =>
                      updateCustomer(
                        "area",
                        event.target.value as "dhaka" | "outside"
                      )
                    }
                  >
                    <option value="dhaka">Inside Dhaka — ৳70</option>
                    <option value="outside">Outside Dhaka — ৳150</option>
                  </select>
                </label>

                <label>
                  Additional Notes (Optional)
                  <textarea
                    placeholder="Landmark or special delivery instructions..."
                    value={customer.notes}
                    onChange={(event) =>
                      updateCustomer("notes", event.target.value)
                    }
                    rows={2}
                  />
                </label>

                <div className="checkout-summary">
                  <h3>Your Order</h3>

                  {cartItems.map((item) => (
                    <div className="checkout-summary-row" key={item.product.id}>
                      <span>
                        {item.product.name} × {item.quantity}
                      </span>
                      <span>
                        {money(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}

                  <div className="checkout-summary-row">
                    <span>Subtotal</span>
                    <span>{money(cartSubtotal)}</span>
                  </div>

                  <div className="checkout-summary-row">
                    <span>Delivery Charge</span>
                    <span>{money(deliveryFee)}</span>
                  </div>

                  <div className="checkout-total">
                    <strong>Total Payable</strong>
                    <strong>{money(finalTotal)}</strong>
                  </div>
                </div>

                <div className="payment-method">
                  <strong>Payment Method</strong>
                  <span>Cash on Delivery (COD)</span>
                </div>

                {hasMissingPrices && (
                  <p className="checkout-warning">
                    Some product prices are still missing. This is a
                    provisional test order, not a final customer invoice.
                  </p>
                )}

                <button
  type="submit"
  className="place-order-btn"
  disabled={isSubmittingOrder}
>
  {isSubmittingOrder
    ? "Placing Order..."
    : `Place Order — ${money(finalTotal)}`}
  <ArrowRight size={17} />
</button>

                <p className="checkout-privacy-note">
                  Please check your phone number and address before placing
                  your order.
                </p>
              </form>
            </div>
          </div>
        )}

        {/* ORDER RECEIPT */}
        {orderReceipt && (
          <div className="checkout-overlay receipt-overlay">
            <div className="checkout-box receipt-box">
              <div className="receipt-success">
                <CheckCircle size={34} />
              </div>

              <span className="eyebrow">GORGEOUS & BEAUTIFUL</span>
              <h2>Thank You for Your Order!</h2>
              <p className="checkout-subtitle">
                Your test order has been saved in this browser.
              </p>

              <div className="receipt-order-id">
                <span>Order Number</span>
                <strong>{orderReceipt.orderId}</strong>
              </div>

              <div className="checkout-summary">
                <h3>Order Summary</h3>

                {orderReceipt.items.map((item) => (
                  <div className="checkout-summary-row" key={item.product.id}>
                    <span>
                      {item.product.name} × {item.quantity}
                    </span>
                    <span>
                      {money(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}

                <div className="checkout-summary-row">
                  <span>Subtotal</span>
                  <span>{money(orderReceipt.subtotal)}</span>
                </div>

                <div className="checkout-summary-row">
                  <span>Delivery</span>
                  <span>{money(orderReceipt.delivery)}</span>
                </div>

                <div className="checkout-total">
                  <strong>Total</strong>
                  <strong>{money(orderReceipt.total)}</strong>
                </div>
              </div>

              <div className="receipt-customer">
                <p><strong>Customer:</strong> {orderReceipt.customer.name}</p>
                <p><strong>Phone:</strong> {orderReceipt.customer.phone}</p>
                <p><strong>Address:</strong> {orderReceipt.customer.address}</p>
                <p>
                  <strong>Area:</strong>{" "}
                  {orderReceipt.customer.area === "dhaka"
                    ? "Inside Dhaka"
                    : "Outside Dhaka"}
                </p>
                {orderReceipt.customer.notes && (
                  <p><strong>Notes:</strong> {orderReceipt.customer.notes}</p>
                )}
                <p><strong>Payment:</strong> {orderReceipt.paymentMethod}</p>
                <p><strong>Order Date:</strong> {orderReceipt.createdAt}</p>
              </div>

              <div className="receipt-actions">
                <button
                  className="place-order-btn"
                  onClick={() => window.print()}
                >
                  <Printer size={17} /> Print Receipt
                </button>

                <button
                  className="receipt-home-btn"
                  onClick={closeAllOverlays}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-main">
          <a className="brand footer-brand" href="#">
            <span className="brand-symbol">G&B</span>
            <span className="brand-name">
              GORGEOUS <span>&</span> BEAUTIFUL
              <small>BEAUTY • CARE • CONFIDENCE</small>
            </span>
          </a>

          <p>
            We believe that you are Gorgeous and you make the world beautiful.
          </p>

          <div className="footer-contact">
            <a href="tel:+8801707724260">+880 1707-724260</a>
            <a href="mailto:gorgeousbeautiful2017@gmail.com">
              gorgeousbeautiful2017@gmail.com
            </a>
          </div>

  
        </div>

        
<div className="footer-bottom">
  <span>© {new Date().getFullYear()} Gorgeous & Beautiful.</span>
  <span>Made with love for your beauty.</span>
</div>

<div className="developer-credit">
  <p>Website Designed & Developed By</p>
  <h3>Adil Mahmud Ayon</h3>
  <a href="tel:+8801862695696">
    Contact: 01862695696
  </a>
  <a href="mailto:adilmahmudayon@gmail.com">
    Email: adilmahmudayon@gmail.com
  </a>
</div>

      </footer>
    </div>
  );
}

export default App;