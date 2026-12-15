const cart = new Map();
const cartDialog = document.querySelector('[data-cart-dialog]');
const cartItems = document.querySelector('[data-cart-items]');
const cartCount = document.querySelector('[data-cart-count]');
const cartTotal = document.querySelector('[data-cart-total]');
const toast = document.querySelector('[data-toast]');
let toastTimer;

const formatPrice = (amount) => `₱${amount.toLocaleString('en-PH')}`;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function renderCart() {
    const products = [...cart.values()];
    const itemCount = products.reduce((sum, product) => sum + product.quantity, 0);
    const total = products.reduce((sum, product) => sum + product.price * product.quantity, 0);

    cartCount.textContent = itemCount;
    cartTotal.textContent = formatPrice(total);

    if (products.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Your bag is waiting for a little bloom. <span aria-hidden="true">✿</span></p>';
        return;
    }

    cartItems.innerHTML = products.map((product) => `
        <article class="cart-row">
            <div>
                <h3>${product.name}</h3>
                <p>${formatPrice(product.price)} each</p>
            </div>
            <div class="quantity-control" aria-label="Quantity for ${product.name}">
                <button type="button" data-quantity="${product.name}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
                <span>${product.quantity}</span>
                <button type="button" data-quantity="${product.name}" data-change="1" aria-label="Add one ${product.name}">+</button>
            </div>
        </article>
    `).join('');
}

document.querySelectorAll('[data-add-to-cart]').forEach((button) => {
    button.addEventListener('click', () => {
        const { name, price } = button.dataset;
        const product = cart.get(name) ?? { name, price: Number(price), quantity: 0 };
        product.quantity += 1;
        cart.set(name, product);
        renderCart();
        button.classList.add('is-added');
        window.setTimeout(() => button.classList.remove('is-added'), 700);
        showToast(`${name} added to your bag ♡`);
    });
});

document.querySelector('[data-open-cart]').addEventListener('click', () => cartDialog.showModal());
document.querySelector('[data-close-cart]').addEventListener('click', () => cartDialog.close());

cartItems.addEventListener('click', (event) => {
    const button = event.target.closest('[data-quantity]');
    if (!button) return;

    const product = cart.get(button.dataset.quantity);
    if (!product) return;

    product.quantity += Number(button.dataset.change);
    if (product.quantity <= 0) cart.delete(product.name);
    renderCart();
});

document.querySelector('[data-checkout]').addEventListener('click', () => {
    if (cart.size === 0) {
        showToast('Your bag is waiting for a little bloom.');
        return;
    }

    showToast('Your flowers are ready for checkout!');
});

cartDialog.addEventListener('click', (event) => {
    if (event.target === cartDialog) cartDialog.close();
});

renderCart();
