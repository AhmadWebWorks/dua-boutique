// DUA BOUTIQUE - SAFE SHOPPING CART SYSTEM

const CART_KEY = "duaBoutiqueCart";

function getCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        if (!Array.isArray(saved)) return [];

        return saved.filter(item => {
            if (!item || typeof item !== "object") return false;
            const price = Number(item.price);
            const quantity = Number(item.quantity);
            return typeof item.name === "string" &&
                item.name.trim() !== "" &&
                Number.isFinite(price) && price >= 0 &&
                Number.isInteger(quantity) && quantity > 0;
        }).map(item => ({
            ...item,
            price: Number(item.price),
            quantity: Number(item.quantity)
        }));
    } catch (error) {
        console.warn("Could not read the saved shopping cart.", error);
        return [];
    }
}

function saveCart(cart) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        return true;
    } catch (error) {
        console.error("Could not save the shopping cart.", error);
        alert("Your cart could not be saved. Please check your browser storage.");
        return false;
    }
}

function addToCart(product) {
    if (!product || typeof product.name !== "string" ||
        !Number.isFinite(Number(product.price)) || Number(product.price) < 0) {
        alert("This product cannot be added right now.");
        return;
    }

    const cart = getCart();
    const existingProduct = cart.find(item => item.id === product.id);

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            ...product,
            price: Number(product.price),
            quantity: 1
        });
    }

    if (saveCart(cart)) {
        alert(product.name + " added to cart!");
    }
}

function displayCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");
    const checkoutLink = document.getElementById("checkout-link");

    if (!cartItems || !cartCount || !cartTotal) return;

    const cart = getCart();
    cartItems.replaceChildren();

    let totalItems = 0;
    let totalAmount = 0;

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Your cart is empty. Explore our collections and add products to begin.";
        cartItems.appendChild(emptyMessage);
    }

    cart.forEach((item, index) => {
        totalItems += item.quantity;
        totalAmount += item.price * item.quantity;

        const product = document.createElement("article");
        product.className = "cart-product";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "Price: Rs. " + item.price.toLocaleString("en-PK");

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        const controls = document.createElement("div");
        controls.className = "cart-controls";

        const increase = document.createElement("button");
        increase.type = "button";
        increase.textContent = "+";
        increase.setAttribute("aria-label", "Increase quantity of " + item.name);
        increase.addEventListener("click", () => changeQuantity(index, 1));

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.textContent = "−";
        decrease.setAttribute("aria-label", "Decrease quantity of " + item.name);
        decrease.addEventListener("click", () => changeQuantity(index, -1));

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", "Remove " + item.name + " from cart");
        remove.addEventListener("click", () => removeFromCart(index));

        controls.append(increase, decrease, remove);
        product.append(name, price, quantity, controls);
        cartItems.appendChild(product);
    });

    cartCount.textContent = totalItems.toLocaleString("en-PK");
    cartTotal.textContent = totalAmount.toLocaleString("en-PK");

    if (checkoutLink) {
        const isEmpty = totalItems === 0;
        checkoutLink.setAttribute("aria-disabled", String(isEmpty));
        checkoutLink.tabIndex = isEmpty ? -1 : 0;
        checkoutLink.classList.toggle("is-disabled", isEmpty);
        checkoutLink.href = isEmpty ? "cart.html" : "checkout.html";
    }
}

function changeQuantity(index, change) {
    const cart = getCart();
    if (!cart[index]) return;

    cart[index].quantity += change;
    if (cart[index].quantity <= 0) cart.splice(index, 1);

    if (saveCart(cart)) displayCart();
}

function removeFromCart(index) {
    const cart = getCart();
    if (!cart[index]) return;

    cart.splice(index, 1);
    if (saveCart(cart)) displayCart();
}

document.addEventListener("DOMContentLoaded", displayCart);
