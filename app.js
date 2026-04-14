const STORAGE_KEY = "sooqy-products";

const form = document.getElementById("productForm");
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const categoryInput = document.getElementById("category");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const productsGrid = document.getElementById("productsGrid");
const productsCount = document.getElementById("productsCount");
const themeToggle = document.getElementById("themeToggle");
const template = document.getElementById("productTemplate");

let products = loadProducts();

function loadProducts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [
      { id: crypto.randomUUID(), name: "سماعة بلوتوث", price: 249, category: "إلكترونيات" },
      { id: crypto.randomUUID(), name: "قميص رياضي", price: 120, category: "ملابس" },
    ];
  }

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function formatPrice(value) {
  return new Intl.NumberFormat("ar-SA", { style: "currency", currency: "SAR" }).format(value);
}

function getVisibleProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = filterCategory.value;

  return products.filter((p) => {
    const matchesText = p.name.toLowerCase().includes(query);
    const matchesCategory = category === "all" || p.category === category;
    return matchesText && matchesCategory;
  });
}

function render() {
  const visible = getVisibleProducts();
  productsGrid.innerHTML = "";
  productsCount.textContent = `${visible.length} منتج`;

  if (visible.length === 0) {
    productsGrid.innerHTML = "<p>لا توجد منتجات مطابقة.</p>";
    return;
  }

  visible.forEach((product) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.querySelector(".product-name").textContent = product.name;
    node.querySelector(".product-category").textContent = product.category;
    node.querySelector(".product-price").textContent = formatPrice(product.price);

    node.querySelector(".delete-btn").addEventListener("click", () => {
      products = products.filter((p) => p.id !== product.id);
      persist();
      render();
    });

    productsGrid.appendChild(node);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const item = {
    id: crypto.randomUUID(),
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    category: categoryInput.value,
  };

  products.unshift(item);
  persist();
  form.reset();
  render();
});

searchInput.addEventListener("input", render);
filterCategory.addEventListener("change", render);

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

render();
