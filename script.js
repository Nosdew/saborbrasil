// ==========================================
// CONFIGURAÇÃO DO RESTAURANTE
// ==========================================
const WHATSAPP_NUMBER = "5511999999999"; // Código do país + DDD + Número (somente números)

const products = [
  {
    id: 1,
    name: "Feijoada Completa (Individual)",
    desc: "Feijoada tradicional, arroz branco, couve refogada, farofa e laranja.",
    price: 32.90,
    category: "pratos",
    img: "https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 2,
    name: "Picanha na Chapa",
    desc: "Arroz, feijão tropeiro, mandioca frita e vinagrete.",
    price: 44.90,
    category: "pratos",
    img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 3,
    name: "X-Brasil Artesanal",
    desc: "Pão brioche, hambúrguer 180g, queijo prato, bacon crocante e maionese verde.",
    price: 26.50,
    category: "lanches",
    img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 4,
    name: "Pastel de Carne com Queijo",
    desc: "Pastel grande sequinho e crocante recheado na hora.",
    price: 12.00,
    category: "lanches",
    img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 5,
    name: "Guaraná Antarctica Lata 350ml",
    desc: "Lata bem gelada.",
    price: 6.00,
    category: "bebidas",
    img: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 6,
    name: "Suco Natural de Laranja 500ml",
    desc: "Espremido na hora, sem adição de açúcar.",
    price: 10.00,
    category: "bebidas",
    img: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=300&q=80"
  }
];

let cart = [];

// Formata número para Real (R$)
function formatCurrency(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Renderiza os produtos na tela
function renderMenu(category = "todos") {
  const menuList = document.getElementById("menu-list");
  menuList.innerHTML = "";

  const filtered = category === "todos" 
    ? products 
    : products.filter(p => p.category === category);

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${product.img}" alt="${product.name}" class="product-img">
      <div class="product-info">
        <h3>${product.name}</h3>
        <p>${product.desc}</p>
        <div class="product-bottom">
          <span class="price">${formatCurrency(product.price)}</span>
          <button class="add-btn" onclick="addToCart(${product.id})">+ Adicionar</button>
        </div>
      </div>
    `;
    menuList.appendChild(card);
  });
}

// Filtro de categorias
document.querySelectorAll(".cat-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".cat-btn.active").classList.remove("active");
    btn.classList.add("active");
    renderMenu(btn.dataset.category);
  });
});

// Adiciona item ao carrinho
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
}

// Altera quantidade no carrinho
function changeQty(productId, delta) {
  const itemIndex = cart.findIndex(item => item.id === productId);
  if (itemIndex === -1) return;

  cart[itemIndex].qty += delta;

  if (cart[itemIndex].qty <= 0) {
    cart.splice(itemIndex, 1);
  }

  updateCartUI();

  if (cart.length === 0) {
    toggleCart();
  }
}

// Calcula frete atual
function getDeliveryFee() {
  const deliveryType = document.getElementById("delivery-type").value;
  if (deliveryType === "retirada") return 0;

  const neighborhoodSelect = document.getElementById("neighborhood");
  return parseFloat(neighborhoodSelect.value) || 0;
}

// Atualiza interface do carrinho e valores
function updateCartUI() {
  const cartFab = document.getElementById("cart-fab");
  const cartCount = document.getElementById("cart-count");
  const fabTotal = document.getElementById("fab-total");
  const cartItemsContainer = document.getElementById("cart-items");

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const deliveryFee = getDeliveryFee();
  const total = subtotal + deliveryFee;

  if (totalItems > 0) {
    cartFab.classList.remove("hidden");
  } else {
    cartFab.classList.add("hidden");
  }

  cartCount.innerText = totalItems;
  fabTotal.innerText = formatCurrency(total);

  // Renderiza lista dentro do modal
  cartItemsContainer.innerHTML = "";
  cart.forEach(item => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span>${formatCurrency(item.price * item.qty)}</span>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    `;
    cartItemsContainer.appendChild(div);
  });

  document.getElementById("subtotal-value").innerText = formatCurrency(subtotal);
  document.getElementById("delivery-value").innerText = deliveryFee === 0 ? "Grátis" : formatCurrency(deliveryFee);
  document.getElementById("total-value").innerText = formatCurrency(total);
}

// Abre/Fecha modal do carrinho
function toggleCart() {
  const modal = document.getElementById("cart-modal");
  modal.classList.toggle("hidden");
}

// Alterna campos de endereço conforme entrega/retirada
function handleDeliveryChange() {
  const type = document.getElementById("delivery-type").value;
  const deliveryFields = document.getElementById("delivery-fields");
  
  if (type === "retirada") {
    deliveryFields.classList.add("hidden");
  } else {
    deliveryFields.classList.remove("hidden");
  }
  updateCartUI();
}

// Mostra campo de troco se pagamento for dinheiro
function handlePaymentChange() {
  const payment = document.getElementById("payment-method").value;
  const changeField = document.getElementById("change-field");

  if (payment === "Dinheiro") {
    changeField.classList.remove("hidden");
  } else {
    changeField.classList.add("hidden");
  }
}

// Monta a mensagem e redireciona para o WhatsApp
function sendToWhatsApp() {
  if (cart.length === 0) return;

  const customerName = document.getElementById("customer-name").value.trim();
  const deliveryType = document.getElementById("delivery-type").value;
  const address = document.getElementById("address").value.trim();
  const paymentMethod = document.getElementById("payment-method").value;
  const changeFor = document.getElementById("change-for").value.trim();
  const notes = document.getElementById("notes").value.trim();

  if (!customerName) {
    alert("Por favor, informe seu nome.");
    return;
  }

  if (deliveryType === "entrega" && !address) {
    alert("Por favor, informe o endereço de entrega.");
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const deliveryFee = getDeliveryFee();
  const total = subtotal + deliveryFee;

  let message = `*NOVO PEDIDO - SABOR BRASIL*\n`;
  message += `----------------------------------\n`;
  message += `*Cliente:* ${customerName}\n\n`;
  message += `*ITENS DO PEDIDO:*\n`;

  cart.forEach(item => {
    message += `▪ ${item.qty}x ${item.name} - ${formatCurrency(item.price * item.qty)}\n`;
  });

  message += `\n----------------------------------\n`;

  if (deliveryType === "entrega") {
    const neighborhoodSelect = document.getElementById("neighborhood");
    const neighborhoodName = neighborhoodSelect.options[neighborhoodSelect.selectedIndex].dataset.name;
    message += `*Tipo:* Entrega (Delivery)\n`;
    message += `*Bairro:* ${neighborhoodName}\n`;
    message += `*Endereço:* ${address}\n`;
  } else {
    message += `*Tipo:* Retirar no Balcão\n`;
  }

  message += `*Pagamento:* ${paymentMethod}\n`;
  if (paymentMethod === "Dinheiro" && changeFor) {
    message += `*Troco para:* ${changeFor}\n`;
  }

  if (notes) {
    message += `*Observações:* ${notes}\n`;
  }

  message += `----------------------------------\n`;
  message += `Subtotal: ${formatCurrency(subtotal)}\n`;
  message += `Taxa de Entrega: ${deliveryFee === 0 ? "Grátis" : formatCurrency(deliveryFee)}\n`;
  message += `*TOTAL: ${formatCurrency(total)}*`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
  
  window.open(whatsappUrl, "_blank");
}

// Inicializa o cardápio
renderMenu();