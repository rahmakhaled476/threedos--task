# Looma Store

E-commerce web app built with HTML5, CSS3, Bootstrap 5, and Vanilla JavaScript using the Route E-commerce API (`https://ecommerce.routemisr.com`).

## Features

- Auth flow: Sign Up, Sign In, Forgot Password, Verify Reset Code, and Reset Password.
- Real-time input validation on all auth forms using Bootstrap `is-valid` and `is-invalid` classes.
- Products page with live search and category filtering.
- Product details page (`details.html?id=...`) with thumbnail gallery.
- Protected Cart page (`cart.html`) with add, quantity update, remove item, and clear cart actions.
- Navbar cart badge, loading spinners, API error alerts, toast notifications, and logout.

## Files

- `index.html` - Products home page
- `details.html` - Product details page
- `cart.html` - Protected shopping cart
- `signin.html`, `signup.html`, `forgot-password.html`, `verify-code.html` - Auth pages
- `css/style.css` - Custom styles
- `js/api.js` - Shared fetch helper, token storage, navbar, and toasts
- `js/validation.js` - Real-time form validation
- `js/auth.js` - Auth form handlers
- `js/products.js` - Products listing and add to cart
- `js/details.js` - Product details page logic
- `js/cart.js` - Cart operations

## Run Locally

Open the folder with VS Code Live Server or run:

```bash
python -m http.server 8000
```
