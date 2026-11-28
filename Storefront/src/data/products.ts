export type Product = {
  id: string;
  name: string;
  category: string;
  segment: string;
  price: number;
  oldPrice?: number;
  image: string;
  images?: string[];
  description: string;
  featured?: boolean;
};

export type Segment = {
  id: string;
  name: string;
};

export type Category = {
  id: string;
  name: string;
  description: string;
  segments: Segment[];
};

export const categories: Category[] = [
  {
    id: "cosmetics",
    name: "Cosmetics",
    description: "Discover beauty essentials for every occasion.",
    segments: [
      { id: "lipstick", name: "Lipstick" },
      { id: "foundation-face", name: "Foundation & Face" },
      { id: "eye-makeup-tools", name: "Eye Makeup Tools" },
      { id: "primer-setting-spray", name: "Primer & Setting Spray" }
    ]
  },
  {
    id: "skincare",
    name: "Skincare",
    description: "Care for your skin with everyday essentials.",
    segments: [
      { id: "skincare-face", name: "Face" },
      { id: "hair", name: "Hair" },
      { id: "body", name: "Body" }
    ]
  }
];

export const products: Product[] = [
  {
    id: "product-1",
    name: "Product 1",
    category: "cosmetics",
    segment: "lipstick",
    price: 0,
    image: "/products/2db316cd-2964-4984-8a41-85e8ad040a2e.jpg",
    description: "Product details coming soon.",
    featured: true
  },
  {
    id: "product-2",
    name: "Product 2",
    category: "cosmetics",
    segment: "foundation-face",
    price: 0,
    image: "/products/3cb49066-e9df-4ef2-b94c-906fc6678454.jpg",
    description: "Product details coming soon.",
    featured: true
  },
  {
    id: "product-3",
    name: "Product 3",
    category: "skincare",
    segment: "body",
    price: 0,
    image: "/products/4c861526-94f9-4e6a-b83b-b4e83f49c43a.jpg",
    description: "Product details coming soon."
  },
  {
    id: "product-4",
    name: "Product 4",
    category: "cosmetics",
    segment: "eye-makeup-tools",
    price: 0,
    image: "/products/9e43cd8f-c1a1-44ea-8f9d-80579f02ca24.jpg",
    description: "Product details coming soon."
  }
];