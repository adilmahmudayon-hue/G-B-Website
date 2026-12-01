
# Gorgeous & Beautiful
### Beauty • Care • Confidence

A modern cosmetics and skincare e-commerce platform built for **Gorgeous & Beautiful**, designed to provide customers with a smooth online shopping experience and the business owner with a dedicated store management dashboard.

<p align="center">
  <a href="https://g-b-website.vercel.app">
    <strong>Visit the Live Storefront</strong>
  </a>
</p>

---

## Project Overview

Gorgeous & Beautiful is a full-stack e-commerce project with two separate web applications:

- **Customer Storefront:** Customers browse products, add items to their shopping cart, and place orders without creating an account.
- **Admin Dashboard:** The owner manages products, reviews customer orders, updates order statuses, and manages administrator information.

The platform is designed primarily for the Bangladesh market, with Bangladeshi mobile number validation and prices displayed in Bangladeshi Taka (৳).

## Live Links

| Resource | Link |
|---|---|
| Customer Website | https://g-b-website.vercel.app |
| GitHub Repository | https://github.com/adilmahmudayon-hue/G-B-Website |
| Vercel Dashboard | https://vercel.com/dashboard |
| Supabase Dashboard | https://supabase.com/dashboard |

The Admin application is deployed separately. Find its actual login URL from the Admin Vercel project's latest successful Production deployment by clicking **Visit**. The Vercel management dashboard is not the Admin login page.

## Main Features

### Customer Storefront

- Responsive and professional website design.
- Gorgeous & Beautiful branding and original logo.
- Cosmetics and Skincare product categories.
- Product search and category/segment filtering.
- Product details and multiple product images.
- Shopping cart with quantity adjustment and item removal.
- Cart data saved in the customer's browser.
- Guest checkout without customer registration.
- Customer name, mobile number, delivery address, delivery area, and optional notes.
- Bangladeshi mobile number validation.
- Delivery charge calculation.
- Cash on Delivery checkout.
- Order submission through Supabase.
- Order confirmation receipt after successful submission.

### Admin Dashboard

- Secure administrator sign-in through Supabase Authentication.
- Admin role verification.
- Dashboard overview and order statistics.
- Order search and filtering.
- Customer and order information.
- Order status management.
- Product creation, editing, and deletion.
- Product categories and segments.
- Product prices, stock, descriptions, and active status.
- Product image uploads through Supabase Storage.
- Customer summaries and sales reports.
- Admin profile settings.
- Developer contact information.
- Administrator password update.

### Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 19 |
| Programming language | TypeScript |
| Build tool | Vite |
| Styling | CSS |
| Icons | Lucide React |
| Backend platform | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Image storage | Supabase Storage |
| Hosting | Vercel |
| Version control | Git and GitHub |

## System Architecture

```mermaid
flowchart TB
    Customer[Customer]
    Owner[Owner / Admin]

    subgraph Hosting["Vercel Hosting"]
        Storefront["Customer Storefront<br/>React + TypeScript"]
        Admin["Admin Dashboard<br/>React + TypeScript"]
    end

    subgraph Backend["Supabase Backend"]
        Auth["Authentication"]
        Database[("PostgreSQL Database")]
        Storage[("Product Image Storage")]
        OrderRPC["Order Creation RPC"]
    end

    Customer --> Storefront
    Owner --> Admin

    Storefront --> Database
    Storefront --> OrderRPC
    OrderRPC --> Database

    Admin --> Auth
    Admin --> Database
    Admin --> Storage
```

## Customer Order Workflow

```mermaid
flowchart TD
    A["Open Storefront"] --> B["Browse Products"]
    B --> C["Add Products to Cart"]
    C --> D["Review Shopping Cart"]
    D --> E["Enter Delivery Details"]
    E --> F{"Valid Information?"}
    F -->|No| E
    F -->|Yes| G["Submit Order"]
    G --> H["Supabase Saves Order"]
    H --> I["Customer Receives Receipt"]
    I --> J["Owner Reviews Order"]
    J --> K["Owner Updates Order Status"]
```

## Repository Structure

```text
G-B-Website/
│
├── README.md
│
├── docs/
│   └── OWNER-HANDOVER.md
│
├── Storefront/
│   ├── public/
│   │   ├── gb-logo.webp
│   │   └── products/
│   │
│   ├── src/
│   │   ├── data/
│   │   ├── lib/
│   │   │   └── supabase.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── main.tsx
│   │
│   └── package.json
│
└── admin/
    ├── public/
    │   └── gb-logo.webp
    │
    ├── src/
    │   ├── lib/
    │   │   └── supabase.ts
    │   ├── AdminAuth.tsx
    │   ├── ProductManagement.tsx
    │   ├── App.tsx
    │   ├── App.css
    │   └── main.tsx
    │
    └── package.json
```

## Database and Backend

The application uses Supabase for its backend services.

| Resource | Purpose |
|---|---|
| `products` | Product information, prices, categories, stock, and visibility |
| `orders` | Customer order records |
| `order_items` | Individual products belonging to an order |
| `profiles` | Administrator role verification |
| `admin_settings` | Admin profile and developer contact information |
| `product-images` | Product image storage bucket |
| `place_storefront_order` | Database function used by customer checkout |

The database schema, permissions, and Row Level Security policies must be maintained in Supabase.

## Local Development Setup

### Requirements

- Node.js
- npm
- Git
- Supabase project access

### 1. Clone the repository

```powershell
git clone https://github.com/adilmahmudayon-hue/G-B-Website.git
cd G-B-Website
```

### 2. Configure Storefront

```powershell
cd Storefront
npm install
```

Create `Storefront/.env.local`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Run:

```powershell
npm run dev
```

### 3. Configure Admin

Open another terminal:

```powershell
cd C:\Users\DELL\Desktop\G-B-Website\admin
npm install
```

Create `admin/.env.local`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Run:

```powershell
npm run dev
```

### 4. Production Build

Storefront:

```powershell
cd C:\Users\DELL\Desktop\G-B-Website\Storefront
npm run build
```

Admin:

```powershell
cd C:\Users\DELL\Desktop\G-B-Website\admin
npm run build
```

## Deployment

The applications are deployed separately through Vercel.

| Application | Vercel Root Directory | Build Command | Output |
|---|---|---|---|
| Storefront | `Storefront` | `npm run build` | `dist` |
| Admin | `admin` | `npm run build` | `dist` |

The connected Vercel projects deploy changes from the GitHub `main` branch.

## Security

- Never commit `.env.local` files.
- Never expose Supabase service-role or secret keys in frontend code.
- Keep administrator credentials private.
- Admin authorization depends on the Supabase `profiles` table and the `admin` role.
- Keep database Row Level Security policies enabled and correctly configured.
- Back up the database before making structural changes.

## Current Limitations and Future Improvements

The following items should be considered before expanding business operations:

1. Delivery fees are currently calculated in the Storefront code: ৳70 inside Dhaka and ৳150 outside Dhaka. Admin delivery-fee inputs are not yet persisted as shared settings.
2. The current checkout uses Cash on Delivery; an online payment gateway is not documented as integrated.
3. Customer accounts and customer order-history dashboards are intentionally excluded.
4. Automated SMS, email, and WhatsApp order notifications are not documented as integrated.
5. Database schema migrations should be added to version control for easier future maintenance.
6. Database backups, monitoring, and business reporting can be improved.

## Owner Documentation

See [Owner Handover and Usage Guide](docs/OWNER-HANDOVER.md) for daily store operation, product management, order processing, security, troubleshooting, and maintenance.

---

**Project:** Gorgeous & Beautiful  
**Platform:** Cosmetics & Skincare E-commerce  
**Year:** 2026

© 2026 Gorgeous & Beautiful. All rights reserved.
