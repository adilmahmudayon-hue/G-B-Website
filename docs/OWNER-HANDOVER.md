
# Gorgeous & Beautiful
## Owner Handover and Website Usage Guide

Welcome to the Gorgeous & Beautiful online store.

This document explains how to operate the website, manage products, process customer orders, and maintain the platform.

---

## 1. Important Website Links

| Purpose | Link |
|---|---|
| Customer website | https://g-b-website.vercel.app |
| GitHub source code | https://github.com/adilmahmudayon-hue/G-B-Website |
| Vercel management | https://vercel.com/dashboard |
| Supabase backend | https://supabase.com/dashboard |

### Customer Link

Share this link with customers:

https://g-b-website.vercel.app

You can share it through:

- Facebook business page
- Instagram profile
- WhatsApp
- Messenger
- Business advertisements
- Product promotions

### Admin Link

The Admin application has its own Vercel deployment.

To find the live Admin login address:

1. Sign in to Vercel.
2. Open the G-B-Website Admin project.
3. Select Deployments.
4. Open the latest successful Production deployment.
5. Click Visit.
6. Bookmark the resulting website address.

Keep this link private. Share it only with trusted staff who need administrator access.

Do not share the Vercel project-management dashboard as the Admin login link.

---

## 2. How to Start Running the Business

Before accepting public orders:

1. Sign in to the Admin website.
2. Add your real products.
3. Add accurate product prices.
4. Upload product photographs.
5. Enter stock quantities.
6. Check that active products appear on the customer website.
7. Place a controlled test order.
8. Verify that the order appears in Admin.
9. Confirm delivery arrangements and customer contact details.

Once these checks are complete, share the customer website with your customers.

---

## 3. Managing Products

Open the Admin dashboard and select Products.

### Add a product

1. Click Add New Product.
2. Enter the product name.
3. Select Cosmetics or Skincare.
4. Select a product segment.
5. Enter the selling price.
6. Enter an old price only if applicable.
7. Enter stock quantity.
8. Add a description.
9. Upload product images.
10. Set the product as active.
11. Save the product.

### Edit a product

1. Find the product.
2. Open its edit option.
3. Update the information.
4. Save your changes.
5. Check the customer website.

### Product photographs

- Maximum five photographs per product.
- Each image must be smaller than 1 MB.
- Use clear, genuine product photographs.
- Check that the uploaded images display correctly.

### Product availability

Use the product active/inactive setting to control whether it appears in the public product catalog.

Keep product prices and stock quantities accurate.

---

## 4. Managing Customer Orders

Open Orders in the Admin dashboard.

You can review:

- Order number
- Customer name
- Customer phone number
- Delivery address
- Delivery area
- Products and quantities
- Subtotal
- Delivery charge
- Total amount
- Customer notes
- Order status

### Order processing procedure

1. Review newly submitted orders.
2. Contact the customer if confirmation is needed.
3. Verify the delivery address and phone number.
4. Check product availability.
5. Confirm the order.
6. Prepare the parcel.
7. Arrange delivery.
8. Update the order status after delivery.

### Order statuses

| Status | Meaning |
|---|---|
| Pending | New order awaiting review |
| Confirmed | Store accepted the order |
| Completed | Order marked completed |
| Delivered | Customer received the parcel |
| Cancelled | Order will not be fulfilled |

Always keep order statuses accurate.

---

## 5. How Customers Place Orders

Customers do not need to create an account.

1. Open the customer website.
2. Browse Cosmetics or Skincare.
3. Search for products.
4. Open a product to view its details.
5. Select quantity.
6. Add it to the cart.
7. Review the shopping cart.
8. Continue to checkout.
9. Enter name, phone, address, delivery area, and optional notes.
10. Review the total.
11. Place the order.
12. View the order receipt.

The current checkout uses Cash on Delivery.

---

## 6. Delivery Charges — Important

The current customer checkout calculates:

| Delivery Area | Charge |
|---|---:|
| Inside Dhaka | ৳70 |
| Outside Dhaka | ৳150 |

**Important:** The Admin dashboard displays delivery charge input fields, but the current implementation does not save those values as shared database settings.

Changing those fields in Admin should not be assumed to change the amount customers see at checkout.

If delivery fees change, the Storefront code must currently be updated and redeployed. A database-backed delivery settings feature can be implemented later.

---

## 7. Admin Profile and Password

The Store Settings section includes:

- Admin display name
- Admin account email
- Password update
- Developer name
- Developer phone or WhatsApp
- Developer email
- Developer website

The Admin email is managed through Supabase Authentication.

Use a strong, unique password. Never write passwords in developer contact fields or share them publicly.

---

## 8. Daily Business Checklist

At the beginning of each business day:

- [ ] Open the Admin dashboard.
- [ ] Review pending orders.
- [ ] Confirm customer details.
- [ ] Check product availability.
- [ ] Process confirmed orders.
- [ ] Arrange deliveries.
- [ ] Update order statuses.
- [ ] Review cancelled orders.

At the end of the day:

- [ ] Check for unprocessed orders.
- [ ] Review completed and delivered orders.
- [ ] Update product stock where necessary.
- [ ] Keep customer information private.

The current implementation does not document automated SMS, email, or WhatsApp order alerts. Check the Admin dashboard regularly.

---

## 9. Features Not Currently Included

The following features should not be advertised as available until they are implemented and tested:

- Online payments through bKash, Nagad, or cards.
- Customer registration and login.
- Customer My Orders dashboard.
- Customer order tracking portal.
- Automated SMS, email, and WhatsApp notifications.
- Database-backed editable delivery fees.
- Full warehouse and accounting management.

The current project is designed around a simple guest-checkout shopping experience.

---

## 10. Website Maintenance

The project is stored in GitHub:

https://github.com/adilmahmudayon-hue/G-B-Website

Local project folder:

`C:\Users\DELL\Desktop\G-B-Website`

The repository contains two applications:

- `Storefront`
- `admin`

Before publishing code changes, run both production builds.

Storefront:

```powershell
cd C:\Users\DELL\Desktop\G-B-Website\Storefront
npm install
npm run build
```

Admin:

```powershell
cd C:\Users\DELL\Desktop\G-B-Website\admin
npm install
npm run build
```

If both builds succeed, push your changes:

```powershell
cd C:\Users\DELL\Desktop\G-B-Website
git add .
git commit -m "Update Gorgeous and Beautiful website"
git push origin main
```

Vercel should automatically deploy the connected applications.

After deployment, check both live websites.

---

## 11. Security and Data Protection

- Keep administrator passwords private.
- Never commit `.env.local` files.
- Never put Supabase service-role or secret keys in frontend code.
- Keep Vercel and Supabase accounts secure.
- Restrict administrator access to trusted people.
- Maintain correct Supabase Row Level Security policies.
- Back up the database regularly.
- Do not publicly share customer names, addresses, or phone numbers.

---

## 12. Troubleshooting

| Problem | What to check |
|---|---|
| Products do not appear | Check the Supabase products table and active status. |
| Admin login fails | Check Supabase Authentication and the user's admin role. |
| Product images fail | Check the product-images Storage bucket and its policies. |
| Checkout fails | Check Supabase logs and the place_storefront_order function. |
| Orders do not appear in Admin | Check orders, order_items, and database access policies. |
| Website does not update | Check the latest Vercel Production deployment. |
| Supabase configuration error | Check the Vercel environment variables. |

---

## 13. Final Owner Handover Checklist

- [ ] Customer website opens successfully.
- [ ] Actual Admin login URL is bookmarked.
- [ ] Owner can sign in to Admin.
- [ ] Products can be added and edited.
- [ ] Product images display correctly.
- [ ] Customer checkout works.
- [ ] Test orders appear in Admin.
- [ ] Order statuses can be updated.
- [ ] Delivery fees have been verified.
- [ ] Owner has secured GitHub, Vercel, and Supabase accounts.
- [ ] Database backup routine is established.

---

**Handover:** Gorgeous & Beautiful  
**Project Year:** 2026  
**Status:** Storefront and Admin deployed; owner operation guide provided.

© 2026 Gorgeous & Beautiful. All rights reserved.
