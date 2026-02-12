import { productos } from './database.js';

// --- 1. CONFIGURACIÓN Y LIMPIEZA DE MEMORIA ---
let cart = [];

try {
    const storedCart = JSON.parse(localStorage.getItem('cart'));
    if (Array.isArray(storedCart)) {
        cart = storedCart.filter(item => item.id && item.precio && !isNaN(item.precio));
        if (cart.length !== storedCart.length) {
            localStorage.setItem('cart', JSON.stringify(cart));
        }
    }
} catch (e) {
    localStorage.removeItem('cart');
}

// HTML Navbar (CORREGIDO: ALINEACIÓN DERECHA)
const navbarHTML = `
    <div class="nav-content" style="justify-content: flex-start;">
        <a href="index.html" class="logo font-script" style="margin-right: 20px;">Tu Pétalo</a>
        
        <nav style="margin-left: auto; margin-right: 20px;">
            <ul class="nav-links">
                <li><a href="index.html">Inicio</a></li>
                <li><a href="catalogo.html">Catálogo</a></li>
                <li><a href="contacto.html">Contacto</a></li>
            </ul>
        </nav>

        <div style="display: flex; align-items: center; gap: 15px; margin-left: auto md:margin-left: 0;">
            
            <div class="btn btn-primary" id="open-cart-btn" style="width: 45px; height: 45px; padding: 0; position: relative; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 50%;">
                <i class="ph-fill ph-shopping-cart" style="font-size: 1.3rem;"></i>
                <span class="cart-badge" id="cart-count">0</span>
            </div>
            
            <div class="hamburger"><i class="ph ph-list"></i></div>
        </div>
    </div>
`;

// HTML Carrito Lateral
const cartSidebarHTML = `
    <div class="cart-overlay" id="cart-overlay"></div>
    <div class="cart-sidebar" id="cart-sidebar">
        <div class="cart-header">
            <h3><i class="ph-fill ph-shopping-bag"></i> Tu Pedido</h3>
            <div class="close-cart" id="close-cart">&times;</div>
        </div>
        <div class="cart-items" id="cart-items-container"></div>
        <div class="cart-footer">
            <div class="cart-total">
                <span>Total:</span>
                <span id="cart-total-price">S/ 0.00</span>
            </div>
            <button id="btn-checkout" class="btn-checkout">
                <i class="ph-fill ph-whatsapp-logo"></i> Completar Pedido
            </button>
        </div>
    </div>
`;

// HTML Footer
const footerHTML = `
    <div class="container" style="text-align: center; color: white;">
        <h2 class="font-script" style="color: var(--primary-light); font-size: 2.5rem; margin-bottom: 10px;">Tu Pétalo</h2>
        <p style="opacity: 0.8; margin-bottom: 25px;">Regala sonrisas con florcitas.</p>
        
        <div style="display: flex; justify-content: center; gap: 20px; margin-bottom: 30px;">
            <a href="https://www.instagram.com/tu___petalo/" target="_blank" style="color: white; font-size: 1.8rem; transition: 0.3s; opacity: 0.8;" onmouseover="this.style.opacity='1'; this.style.color='var(--primary)'" onmouseout="this.style.opacity='0.8'; this.style.color='white'">
                <i class="ph-fill ph-instagram-logo"></i>
            </a>
            <a href="https://www.facebook.com/helen.sernaquevilchez.5" target="_blank" style="color: white; font-size: 1.8rem; transition: 0.3s; opacity: 0.8;" onmouseover="this.style.opacity='1'; this.style.color='var(--primary)'" onmouseout="this.style.opacity='0.8'; this.style.color='white'">
                <i class="ph-fill ph-facebook-logo"></i>
            </a>
            <a href="https://www.tiktok.com/@he_leeeen" target="_blank" style="color: white; font-size: 1.8rem; transition: 0.3s; opacity: 0.8;" onmouseover="this.style.opacity='1'; this.style.color='var(--primary)'" onmouseout="this.style.opacity='0.8'; this.style.color='white'">
                <i class="ph-fill ph-tiktok-logo"></i>
            </a>
        </div>

        <p style="font-size: 0.8rem; opacity: 0.5; border-top: 1px solid #333; padding-top: 20px;">
            &copy; 2026 Tu Pétalo.
        </p>
    </div>
`;

// --- FUNCIONES DEL CARRITO ---
const saveCart = () => {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
};

window.addToCart = (id) => {
    const prod = productos.find(p => p.id === id);
    if(prod) {
        const existing = cart.find(item => item.id === id);
        if(existing) {
            existing.qty++;
        } else {
            const precioNumerico = Number(prod.precio);
            if(isNaN(precioNumerico)) return;
            cart.push({ ...prod, qty: 1, precio: precioNumerico });
        }
        saveCart();
        openCart();
    }
};

window.removeFromCart = (id) => {
    cart = cart.filter(item => item.id !== id);
    saveCart();
};

window.changeQty = (id, change) => {
    const item = cart.find(item => item.id === id);
    if(item) {
        item.qty += change;
        if(item.qty <= 0) window.removeFromCart(id);
        else saveCart();
    }
};

const updateCartUI = () => {
    // ... (código del badge igual que antes) ...
    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    const badge = document.getElementById('cart-count');
    if(badge) badge.textContent = totalQty;

    const container = document.getElementById('cart-items-container');
    const totalPriceEl = document.getElementById('cart-total-price');
    
    if(container && totalPriceEl) {
        container.innerHTML = '';
        let total = 0;

        if(cart.length === 0) {
            // DISEÑO BONITO PARA CARRITO VACÍO
           container.innerHTML = `
    <div class="empty-cart-msg">
        <div style="background: var(--primary-light); width: 100px; height: 100px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i class="ph-fill ph-basket" style="font-size: 3rem; color: var(--primary); opacity: 1; margin: 0;"></i>
        </div>
        <h4 style="font-size: 1.2rem; color: var(--text-dark); margin-bottom: 5px;">Tu carrito está vacío</h4>
        <p style="font-size: 0.9rem; color: #888;">¡Agrega flores hermosas!</p>
        
        <button onclick="window.location.href='catalogo.html'" class="btn" style="margin-top: 20px; border: 2px solid var(--primary); color: var(--primary); background: transparent; font-weight: 600;">
            Ver Catálogo
        </button>
    </div>`;
        } else {
            cart.forEach(item => {
                const price = Number(item.precio);
                const subtotal = price * item.qty;
                total += subtotal;

                // NUEVO HTML DE LA TARJETA DEL PRODUCTO
                container.innerHTML += `
                    <div class="cart-item">
                        <img src="${item.imagen}" alt="${item.nombre}" onerror="this.src='https://placehold.co/100?text=Foto'">
                        
                        <div class="cart-item-info">
                            <div class="cart-item-title">${item.nombre}</div>
                            <div class="cart-item-price">S/ ${price.toFixed(2)}</div>
                            
                            <div class="cart-controls">
                                <div class="qty-btn" onclick="changeQty(${item.id}, -1)">-</div>
                                <span class="qty-number">${item.qty}</span>
                                <div class="qty-btn" onclick="changeQty(${item.id}, 1)">+</div>
                            </div>
                        </div>
                        
                        <div class="cart-remove" onclick="removeFromCart(${item.id})">
                            <i class="ph-fill ph-trash"></i>
                        </div>
                    </div>
                `;
            });
        }
        totalPriceEl.textContent = `S/ ${total.toFixed(2)}`;
    }
};
window.openCart = () => {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if(sidebar) sidebar.classList.add('active');
    if(overlay) overlay.classList.add('active');
};

window.closeCart = () => {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if(sidebar) sidebar.classList.remove('active');
    if(overlay) overlay.classList.remove('active');
};

const checkout = () => {
    if(cart.length === 0) return alert("Agrega productos primero :)");
    let message = "Hola Helen 🌷, quiero realizar el siguiente pedido:\n\n";
    let total = 0;
    cart.forEach(item => {
        const subtotal = item.precio * item.qty;
        total += subtotal;
        message += `▪️ ${item.qty}x ${item.nombre} (S/${subtotal.toFixed(2)})\n`;
    });
    message += `\n*TOTAL: S/ ${total.toFixed(2)}*\n\n¿Me ayudas con los detalles de pago y envío?`;
    window.open(`https://wa.me/51954046209?text=${encodeURIComponent(message)}`, '_blank');
};

// --- INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
    const header = document.createElement('header');
    header.className = 'navbar';
    header.innerHTML = navbarHTML;
    document.body.prepend(header);

    const cartDiv = document.createElement('div');
    cartDiv.innerHTML = cartSidebarHTML;
    document.body.appendChild(cartDiv);

    const footer = document.createElement('footer');
    footer.style.background = '#1a1a1a';
    footer.style.padding = '60px 0';
    footer.innerHTML = footerHTML;
    document.body.appendChild(footer);

    const openBtn = document.getElementById('open-cart-btn');
    if(openBtn) openBtn.addEventListener('click', openCart);

    const closeBtn = document.getElementById('close-cart');
    if(closeBtn) closeBtn.addEventListener('click', closeCart);

    const overlay = document.getElementById('cart-overlay');
    if(overlay) overlay.addEventListener('click', closeCart);

    const checkoutBtn = document.getElementById('btn-checkout');
    if(checkoutBtn) checkoutBtn.addEventListener('click', checkout);

    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if(hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    updateCartUI();
});