# Online Shopping Website: Front-End E-Commerce

A front-end e-commerce demo: an online store for laptops and mobile phones, set up for India, with prices in Indian rupees (₹). It's built with HTML, CSS, JavaScript, jQuery and Bootstrap. Shoppers can search and filter products, add them to a cart, change quantities, check out with billing and shipping details, and place a simulated order.

**Live demo:** https://gauthaminp.github.io/online-shopping-website/

> **Demo only:** there is no back end. The cart and wishlist are stored in the browser (`localStorage`). Checkout is simulated: no payment is taken, no order is sent anywhere and nothing is shipped.

![Home page](screenshots/home.png)

## Features

- **Product catalog**: laptops and phones with images, ratings, prices in ₹ and a quantity field on each item
- **Search, filters and sorting**: search by name, filter by category, brand and price range, and sort by price or name
- **Wishlist and quick shop**: hover over a product to save it to a wishlist, open a quick view or add it to the cart
- **Shopping cart**: add items, update quantities, remove single items or empty the whole cart, with a running subtotal. The cart is still there after the browser is closed. Adding the same product again increases its quantity instead of creating a duplicate row
- **Indian number format**: amounts use Indian digit grouping, such as ₹ 1,35,000
- **Checkout**: billing and shipping form with a list of Indian states, a 6-digit PIN code check, email validation and a "Same as Billing" option
- **Order review**: summary of items, shipping, total and the customer's details, with a "Place Order" button that shows a demo order number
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
- Bootstrap 4.4 and Font Awesome 4.7 (copies included in `lib/`)
- Browser `localStorage` for the cart and wishlist, and `sessionStorage` for checkout details
- GitHub Pages for hosting

## Getting started

You don't need to install or build anything.

1. Clone the repository:
   ```bash
   git clone https://github.com/GauthamiNP/online-shopping-website.git
   cd online-shopping-website
   ```
2. Open `index.html` in your browser.

If you'd rather use a local server:

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000
```

Or use the **Live Server** extension in VS Code.

## How to use it

1. Go to **Products**, search or filter to find an item, set a quantity and click **Add to cart**.
2. On the **Cart** page, change quantities and click **Update Cart**, remove items with ✕, or click **Empty Cart**.
3. Click **Go To Checkout**, fill in your billing details (tick **Same as Billing** to skip the shipping fields) and click **Submit**.
4. Review your order on the summary page and click **Place Order** to see the demo confirmation.

## Project structure

```
online-shopping-website/
├── index.html         # Home page with image carousel
├── product.html       # Product catalog (laptops and phones)
├── cart.html          # Shopping cart
├── checkout.html      # Billing and shipping form
├── order.html         # Order review and simulated order
├── aboutus.html       # About Us
├── services.html      # Our Services
├── team.html          # Our Team
├── contact.html       # Contact page
├── style.css          # Site styles
├── products.js        # Sample product data
├── catalogue.js       # Product list, search, filters, wishlist and quick shop
├── jquery.store.js    # Cart, validation and simulated checkout
├── lib/               # jQuery, Bootstrap and Font Awesome
├── .nojekyll          # Tells GitHub Pages to serve the files as they are
├── images/            # Product photos and home page banners
└── screenshots/       # Screenshots used in this README
```

## Configuration

- **Products**: edit the list in `products.js`. The brand filter is built from it. To keep the price filter useful, adjust the ranges in `product.html` if your prices change a lot.
- **Currency symbol**: `currency` at the top of `init()` in `jquery.store.js`, and `formatPrice()` in `catalogue.js`.
- **Shipping charges**: `_calculateShipping()` in `jquery.store.js`.

## Deployment

The site is plain static files, so GitHub Pages can serve it straight from the repository:

1. Open **Settings > Pages** in the repository.
2. Under **Build and deployment**, choose **Deploy from a branch**, then the `main` branch and the `/ (root)` folder, and click **Save**.
3. After a minute or two the site is live at the address above. Every push to `main` updates it.

## Limitations

- The cart and wishlist stay in one browser and aren't shared between devices. Checkout details are cleared when the order is placed or the tab is closed.
- There is no database or server-side order processing; orders are not saved anywhere. The contact form is simulated too.
- Prices are checked only in the browser, so this is a front-end demo and not a production store.
- The address, phone number and team members on the Contact and Our Team pages are sample content.

## Author

**Gauthami Nonavinakere Prakash**
[GitHub](https://github.com/GauthamiNP) · [LinkedIn](https://www.linkedin.com/in/gauthami-nonavinakere-prakash-83094631a/)
