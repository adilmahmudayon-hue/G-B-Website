
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  ImagePlus,
  
} from "lucide-react";

import { supabase } from "./lib/supabase";

type Category = "Skincare" | "Cosmetics";

type Product = {
  id: string;
  name: string;
  category: Category;
  segment: string;
  price: number;
  oldPrice?: number;
  stock: number;
  image: string;
  images?: string[];
  description: string;
  active: boolean;
};

type Props = {
  onProductCountChange?: (count: number) => void;
};

const PRODUCT_KEY = "gb-admin-products";
const SEGMENT_KEY = "gb-product-segments";

const defaultSegments: Record<Category, string[]> = {
  Skincare: ["Face Care", "Hair Care", "Body Care"],
  Cosmetics: [
    "Lip Products",
    "Foundation & Face",
    "Eye Makeup",
    "Beauty Tools",
    "Primer & Setting Spray",
  ],
};

const emptyForm = {
  name: "",
  category: "Skincare" as Category,
  segment: "Face Care",
  price: "",
  oldPrice: "",
  stock: "",
  image: "",
  images: [] as string[],
  description: "",
  active: true,
};



function loadSegments(): Record<Category, string[]> {
  try {
    const saved = localStorage.getItem(SEGMENT_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    return {
      Skincare: [
        ...new Set([
          ...defaultSegments.Skincare,
          ...(Array.isArray(parsed.Skincare) ? parsed.Skincare : []),
        ]),
      ],
      Cosmetics: [
        ...new Set([
          ...defaultSegments.Cosmetics,
          ...(Array.isArray(parsed.Cosmetics) ? parsed.Cosmetics : []),
        ]),
      ],
    };
  } catch {
    return {
      Skincare: [...defaultSegments.Skincare],
      Cosmetics: [...defaultSegments.Cosmetics],
    };
  }
}

export default function ProductManagement({
  onProductCountChange,
}: Props) {
  const [products, setProducts] = useState<Product[]>([]);
const [loadingProducts, setLoadingProducts] = useState(true);
  const [segments, setSegments] =
    useState<Record<Category, string[]>>(loadSegments);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [segmentFilter, setSegmentFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [newSegment, setNewSegment] = useState("");
  const [message, setMessage] = useState("");
  const [imageError, setImageError] = useState("");

  // Save products and synchronize the dashboard count.
  useEffect(() => {
    try {
      localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
    } catch {
      alert(
        "Browser storage is full. Please use smaller product images."
      );
    }

    onProductCountChange?.(products.length);
  }, [products, onProductCountChange]);

  // Save custom product segments.
  useEffect(() => {
  async function fetchProducts() {
    setLoadingProducts(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Could not load products:", error.message);
      alert("Could not load products from Supabase.");
      setLoadingProducts(false);
      return;
    }

   
const loadedProducts: Product[] = (data || []).map((item) => {
  const productImages = Array.isArray(item.images)
    ? item.images
    : typeof item.images === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(item.images);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return item.images ? [item.images] : [];
          }
        })()
      : [];

  return {
    id: item.id,
    name: item.name || "",
    category: item.category === "Cosmetics" ? "Cosmetics" : "Skincare",
    segment: item.segment || "",
    price: Number(item.price || 0),
    oldPrice:
      item.old_price == null ? undefined : Number(item.old_price),
    stock: Number(item.stock || 0),
    image: item.image || productImages[0] || "",
    images: productImages,
    description: item.description || "",
    active: item.is_active ?? true,
  };
});


    setProducts(loadedProducts);
    onProductCountChange?.(loadedProducts.length);
    setLoadingProducts(false);
  }

  void fetchProducts();
}, [onProductCountChange]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.segment.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const matchesSegment =
        segmentFilter === "All" ||
        product.segment === segmentFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesSegment
      );
    });
  }, [products, search, categoryFilter, segmentFilter]);

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setMessage("");
    setImageError("");
    setShowForm(true);
  }

  function openEditForm(product: Product) {
  const existingImages =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];

  setEditingId(product.id);

  setForm({
    name: product.name,
    category: product.category,
    segment: product.segment,
    price: String(product.price),
    oldPrice:
      product.oldPrice !== undefined
        ? String(product.oldPrice)
        : "",
    stock: String(product.stock),
    image: existingImages[0] || "",
    images: existingImages,
    description: product.description || "",
    active: product.active,
  });

  setMessage("");
  setImageError("");
  setShowForm(true);
}

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setNewSegment("");
    setMessage("");
    setImageError("");
  }

  function changeCategory(category: Category) {
  setForm((previous) => ({
    ...previous,
    category,
    segment:
      (segments[category] ?? defaultSegments[category] ?? [])[0] || "",
  }));
}


async function uploadImage(file?: File) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setImageError("Please select a valid image file.");
    return;
  }

  if (form.images.length >= 5) {
    setImageError("You can upload a maximum of 5 photos.");
    return;
  }

  if (file.size > 1 * 1024 * 1024) {
    setImageError("Each photo must be smaller than 1 MB.");
    return;
  }

  setImageError("Uploading image...");

  const fileExtension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `products/${crypto.randomUUID()}.${fileExtension}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    console.error("Image upload failed:", uploadError.message);
    setImageError("Image upload failed: " + uploadError.message);
    return;
  }

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  const imageUrl = data.publicUrl;

  setForm((previous) => {
    const updatedImages = [...previous.images, imageUrl];

    return {
      ...previous,
      images: updatedImages,
      image: updatedImages[0],
    };
  });

  setImageError("");
}

 

  function addSegment() {
    const name = newSegment.trim();

    if (!name) {
      setMessage("Please enter a segment name.");
      return;
    }

    const alreadyExists = segments[form.category].some(
      (item) => item.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      setMessage("This segment already exists.");
      return;
    }

    setSegments((previous) => ({
      ...previous,
      [form.category]: [...previous[form.category], name],
    }));

    setForm((previous) => ({
      ...previous,
      segment: name,
    }));

    setNewSegment("");
    setMessage("Segment added successfully.");
  }

  
async function saveProduct(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const price = Number(form.price);
  const stock = Number(form.stock);
  const oldPrice =
    form.oldPrice.trim() === ""
      ? null
      : Number(form.oldPrice);

  if (!form.name.trim() || !form.segment) {
    alert("Please complete the product name and segment.");
    return;
  }

  if (
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(stock) ||
    stock < 0 ||
    (oldPrice !== null &&
      (!Number.isFinite(oldPrice) || oldPrice < 0))
  ) {
    alert("Please enter valid product prices and stock quantities.");
    return;
  }

  const productData = {
    name: form.name.trim(),
    category: form.category,
    segment: form.segment,
    price,
    old_price: oldPrice,
    stock,
    image: form.images[0] || "",
    images: form.images,
    description: form.description.trim(),
    is_active: form.active,
  };

  const { data, error } = editingId
    ? await supabase
        .from("products")
        .update(productData)
        .eq("id", editingId)
        .select()
        .single()
    : await supabase
        .from("products")
        .insert(productData)
        .select()
        .single();

  if (error) {
    console.error("Product save failed:", error);
    alert("Could not save product: " + error.message);
    return;
  }

  const savedProduct: Product = {
    id: data.id,
    name: data.name,
    category: data.category as Category,
    segment: data.segment,
    price: Number(data.price),
    oldPrice:
      data.old_price == null ? undefined : Number(data.old_price),
    stock: Number(data.stock),
    image: data.image || "",
    images: data.images || [],
    description: data.description || "",
    active: data.is_active,
  };

  setProducts((previous) =>
    editingId
      ? previous.map((item) =>
          item.id === editingId ? savedProduct : item
        )
      : [savedProduct, ...previous]
  );

  closeForm();
}


async function deleteProduct(id: string) {
  if (!window.confirm("Delete this product permanently?")) return;

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Product deletion failed:", error.message);
    alert("Could not delete product: " + error.message);
    return;
  }

  setProducts((previous) =>
    previous.filter((item) => item.id !== id)
  );
}




async function toggleActive(id: string) {
  const product = products.find((item) => item.id === id);

  if (!product) return;

  const newStatus = !product.active;

  const { error } = await supabase
    .from("products")
    .update({ is_active: newStatus })
    .eq("id", id);

  if (error) {
    console.error("Product status update failed:", error.message);
    alert("Could not update product status: " + error.message);
    return;
  }

  setProducts((previous) =>
    previous.map((item) =>
      item.id === id
        ? { ...item, active: newStatus }
        : item
    )
  );
}


  const allSegments =
    categoryFilter === "All"
      ? [
          ...new Set([
            ...segments.Skincare,
            ...segments.Cosmetics,
          ]),
        ]
      : segments[categoryFilter as Category];

  return (
    <div className="pm-page">
      <div className="pm-heading">
        <div>
          <span className="pm-eyebrow">STORE MANAGEMENT</span>
          <h1>Products</h1>
          <p>
            Add, edit and manage the products displayed in your store.
          </p>
        </div>

        <button className="pm-primary-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add New Product
        </button>
      </div>

      <div className="pm-simple-dashboard">
        <div className="pm-total-card">
          <div className="pm-total-icon">
            <Package size={24} />
          </div>

          <div>
            <p>Total Products</p>
            <h2>{products.length}</h2>
          </div>
        </div>
      </div>

      <div className="pm-category-panel">
        <h3>Your Product Categories</h3>

        <div className="pm-category-grid">
          {(["Skincare", "Cosmetics"] as Category[]).map(
            (category) => (
              <div className="pm-category-card" key={category}>
                <h4>{category}</h4>

                <div className="pm-segment-list">
                  {(segments[category] ?? defaultSegments[category] ?? []).map((segment) => (
                    <span key={segment}>{segment}</span>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      </div>

      <div className="pm-products-panel">
        <div className="pm-products-heading">
          <div>
            <h3>Product Inventory</h3>
            <p>{filteredProducts.length} products found</p>
          </div>
        </div>

        <div className="pm-filters">
          <div className="pm-search">
            <Search size={18} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setSegmentFilter("All");
            }}
          >
            <option value="All">All Categories</option>
            <option value="Skincare">Skincare</option>
            <option value="Cosmetics">Cosmetics</option>
          </select>

          <select
            value={segmentFilter}
            onChange={(event) =>
              setSegmentFilter(event.target.value)
            }
          >
            <option value="All">All Segments</option>

            {allSegments.map((segment) => (
              <option key={segment} value={segment}>
                {segment}
              </option>
            ))}
          </select>
        </div>

{loadingProducts && <p>Loading products from Supabase...</p>}
        <div className="pm-table-wrap">
          <table className="pm-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="pm-product-cell">
                 {(product.images?.[0] || product.image) ? (
  <img
    src={product.images?.[0] || product.image}
    alt={product.name}
  />
) : (
  <div className="pm-image-placeholder">
    <ImagePlus />
  </div>
)}

                      <div>
                        <strong>{product.name}</strong>
                        <small>
                          {product.description || "No description"}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <strong>{product.category}</strong>
                    <small className="pm-secondary">
                      {product.segment}
                    </small>
                  </td>

                  <td>
                    ৳{product.price.toLocaleString("en-BD")}
                    {product.oldPrice !== undefined && (
                      <small className="pm-old-price">
                        ৳{product.oldPrice.toLocaleString("en-BD")}
                      </small>
                    )}
                  </td>

                  <td>{product.stock}</td>

                  <td>
                    <button
                      className={`pm-toggle ${
                        product.active ? "enabled" : ""
                      }`}
                      onClick={() => toggleActive(product.id)}
                    >
                      {product.active ? "Visible" : "Hidden"}
                    </button>
                  </td>

                  <td>
                    <div className="pm-actions">
                      <button
                        title="Edit product"
                        onClick={() => openEditForm(product)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        title="Delete product"
                        className="delete"
                        onClick={() => deleteProduct(product.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="pm-empty">
                    No products found. Click "Add New Product" to get
                    started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div
          className="pm-modal-backdrop"
          onClick={closeForm}
        >
          <div
            className="pm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="pm-modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>
                <p>
                  Fill in the details below to manage your product.
                </p>
              </div>

              <button
                type="button"
                className="pm-close"
                onClick={closeForm}
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveProduct}>
              <label>Product Name *</label>
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({
                    ...form,
                    name: event.target.value,
                  })
                }
                placeholder="e.g. Hydrating Face Cream"
              />

              <label>Main Category *</label>

              <div className="pm-category-choices">
                {(["Skincare", "Cosmetics"] as Category[]).map(
                  (category) => (
                    <label
                      key={category}
                      className={`pm-choice ${
                        form.category === category ? "selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="category"
                        checked={form.category === category}
                        onChange={() => changeCategory(category)}
                      />
                      {category}
                    </label>
                  )
                )}
              </div>

              <label>Choose Product Segment *</label>

              <div className="pm-checkbox-segments">
                {(segments[form.category] ?? defaultSegments[form.category] ?? []).map((segment) => (
                  <label
                    key={segment}
                    className={`pm-segment-option ${
                      form.segment === segment ? "checked" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.segment === segment}
                      onChange={() =>
                        setForm({ ...form, segment })
                      }
                    />
                    {segment}
                  </label>
                ))}
              </div>

              <div className="pm-new-segment">
                <label>Add a new segment</label>

                <div className="pm-new-segment-row">
                  <input
                    value={newSegment}
                    onChange={(event) =>
                      setNewSegment(event.target.value)
                    }
                    placeholder="Enter new segment name"
                  />

                  <button type="button" onClick={addSegment}>
                    + Add
                  </button>
                </div>

                {message && (
                  <small className="pm-segment-message">
                    {message}
                  </small>
                )}
              </div>

              <div className="pm-form-grid">
                <div>
                  <label>Selling Price (৳) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.price}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        price: event.target.value,
                      })
                    }
                    placeholder="0"
                  />
                </div>

                <div>
                  <label>Previous Price (৳)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.oldPrice}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        oldPrice: event.target.value,
                      })
                    }
                    placeholder="Optional"
                  />
                </div>

                <div>
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        stock: event.target.value,
                      })
                    }
                    placeholder="0"
                  />
                </div>
              </div>

              <label>Product Photos (Maximum 5)</label>

<div className="pm-upload-area">
  <div className="pm-multiple-photo-grid">
    {(Array.isArray(form.images) ? form.images : []).map((photo, index) => (
      <div
        className={`pm-multiple-photo ${
          index === 0 ? "main-photo" : ""
        }`}
        key={`${index}-${photo.slice(0, 30)}`}
      >
        <img src={photo} alt={`Product photo ${index + 1}`} />

        {index === 0 && (
          <span className="pm-main-photo-label">
            Main Photo
          </span>
        )}

        <div className="pm-photo-actions">
          {index !== 0 && (
            <button
              type="button"
              onClick={() => {
                setForm((previous) => {
                  const updatedImages = [...previous.images];
                  const [selectedPhoto] = updatedImages.splice(index, 1);

                  updatedImages.unshift(selectedPhoto);

                  return {
                    ...previous,
                    images: updatedImages,
                    image: updatedImages[0] || "",
                  };
                });
              }}
            >
              Set Main
            </button>
          )}

          <button
            type="button"
            className="pm-remove-photo"
            onClick={() => {
              setForm((previous) => {
                const updatedImages = previous.images.filter(
                  (_, photoIndex) => photoIndex !== index
                );

                return {
                  ...previous,
                  images: updatedImages,
                  image: updatedImages[0] || "",
                };
              });
            }}
          >
            Remove
          </button>
        </div>
      </div>
    ))}

    {form.images.length < 5 && (
      <label className="pm-multiple-upload-button">
        <ImagePlus size={28} />
        <strong>Add Photo</strong>
        <span>
          {form.images.length}/5 photos
        </span>

        <input
          type="file"
          accept="image/*"
          onChange={(event) => {
            uploadImage(event.target.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
      </label>
    )}
  </div>

  <small className="pm-photo-help">
    Upload up to 5 product photos. The first photo is the main photo.
    Select "Set Main" to change it. Maximum 1 MB per photo.
  </small>

  {imageError && (
    <small className="pm-image-error">
      {imageError}
    </small>
  )}
</div>

              <label>Product Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
                placeholder="Write a short description about this product..."
              />

              <label className="pm-active-checkbox">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      active: event.target.checked,
                    })
                  }
                />
                Display this product on the customer website
              </label>

              <div className="pm-modal-actions">
                <button
                  type="button"
                  className="pm-cancel"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="pm-primary-btn"
                >
                  {editingId ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
