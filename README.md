# Online Shopping Website: Front-End E-Commerce Demo

A front-end e-commerce demo: an online store for laptops and mobile phones, set up for India, with prices in Indian rupees (₹). It's built with HTML, CSS, JavaScript, jQuery and Bootstrap. Shoppers can browse products, add them to a cart, change quantities, check out with billing and shipping details, and review their order.

> **Demo only:** there is no back end. The cart, totals and customer details are stored in the browser (`sessionStorage`). The PayPal form uses PayPal's sandbox URL and a placeholder account (`yourbusiness@email.com`), so no real payments are made.

![Home page](screenshots/home.png)

## Features

- **Product catalog**: laptops and phones with images, ratings, prices in ₹ and a quantity field on each item
- **Shopping cart**: add items, update quantities, remove single items or empty the whole cart, with a running subtotal. Adding the same product again increases its quantity instead of creating a duplicate row
- **Indian number format**: amounts use Indian digit grouping, such as ₹ 1,35,000
- **Checkout**: billing and shipping form with a list of Indian states, a 6-digit PIN code check, email validation and a "Same as Billing" option
- **Order review**: summary of items, shipping, total and the customer's details, with a "Pay with PayPal" button
- **Shipping**: free on orders of ₹999 or more, otherwise a flat ₹99
- **Info pages**: About Us, Our Services, Our Team and Contact
- **Responsive layout**: Bootstrap 4 navbar and grid, with a mobile viewport

## Screenshots

| Products | Cart |
|---|---|
| ![Products](screenshots/products.png) | ![Cart](screenshots/cart.png) |

| Checkout | Order review |
|---|---|
| ![Checkout](screenshots/checkout.png) | ![Order review](screenshots/order.png) |

| About Us | Contact |
|---|---|
| ![About Us](screenshots/aboutus.png) | ![Contact](screenshots/contact.png) |

## Tech stack

- HTML5 and CSS3
- JavaScript with jQuery 2
- Bootstrap 4.4 and Font Awesome 4.7 (loaded from CDNs)
- Browser `sessionStorage` for cart and order state
- PayPal Payments Standard form (sandbox)

## Getting started

You don't need to install or build anything.

1. Clone the repository:
   ```bash
   git clone https://github.com/GauthamiNP/online-shopping-website.git
   cd online-shopping-website
   ```
2. Open `index.html` in your browser.

An internet connection is needed because jQuery, Bootstrap and Font Awesome load from CDNs.

If you'd rather use a local server:

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000
```

Or use the **Live Server** extension in VS Code.

## How to use it

1. Go to **Products**, set a quantity and click **Add to cart**.
2. On the **Cart** page, change quantities and click **Update Cart**, remove items with ✕, or click **Empty Cart**.
3. Click **Go To Checkout**, fill in your billing details (tick **Same as Billing** to skip the shipping fields) and click **Submit**.
4. Review your order on the summary page and click **Pay with PayPal**.

## Project structure

```
online-shopping-website/
├── index.html         # Home page with image carousel
├── product.html       # Product catalog (laptops and phones)
├── cart.html          # Shopping cart
├── checkout.html      # Billing and shipping form
├── order.html         # Order review and PayPal button
├── aboutus.html       # About Us
├── services.html      # Our Services
├── team.html          # Our Team
├── contact.html       # Contact page
├── style.css          # Site styles
├── jquery.store.js    # Cart, checkout, validation and PayPal logic
├── images/            # Product photos and home page banners
└── screenshots/       # Screenshots used in this README
```

## Configuration

The store settings are at the top of `init()` in `jquery.store.js`:

| Setting | Purpose | Default |
|---|---|---|
| `currency` / `currencyString` | Currency symbol and code shown on the site | ₹ / `INR` |
| `paypalCurrency` | Currency code sent to PayPal | `INR` |
| `paypalBusinessEmail` | PayPal account that receives payments | `yourbusiness@email.com` |
| `paypalURL` | PayPal endpoint | Sandbox URL |

Shipping charges are set in `_calculateShipping()` in the same file.

To take real payments, set your own PayPal business email and change `paypalURL` to `https://www.paypal.com/cgi-bin/webscr`. For a live store in India, a local payment gateway such as Razorpay is the more common choice, since PayPal doesn't handle payments between Indian buyers and sellers.

## Limitations

- The cart is kept in `sessionStorage`, so it clears when the browser tab is closed.
- There is no database or server-side order processing; orders are not saved anywhere.
- Prices are checked only in the browser, so this is a front-end demo and not a production store.
- The address, phone number and team members on the Contact and Our Team pages are sample content.

## Author

**Gauthami Nonavinakere Prakash**
[GitHub](https://github.com/GauthamiNP) · [LinkedIn](https://www.linkedin.com/in/gauthami-nonavinakere-prakash-83094631a/)
