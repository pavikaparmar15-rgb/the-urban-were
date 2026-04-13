// SAMPLE DATA STORAGE (localStorage for demo)
let products = JSON.parse(localStorage.getItem('urbanvibe-products')) || [
  { id: 1, name: 'Cyber Hoodie', price: 89, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', status: 'active' },
  { id: 2, name: 'Neon T-Shirt', price: 45, image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400', status: 'active' },
  { id: 3, name: 'Tech Jeans', price: 129, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', status: 'active' }
];

let settings = JSON.parse(localStorage.getItem('urbanvibe-settings')) || {
  siteTitle: 'UrbanVibe',
  heroText: 'NextGen Streetwear'
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  updateDashboard();
  renderProducts();
  setupNavigation();
  loadSettings();
  
  // Update main website products
  syncMainWebsite();
});

// Navigation
function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('href').substring(1);
      
      // Update active nav
      document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // Update page title
      document.getElementById('page-title').textContent = item.textContent.trim();
      
      // Show section
      document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
      });
      document.getElementById(targetId).classList.add('active');
    });
  });
}

// DASHBOARD
function updateDashboard() {
  document.getElementById('total-products').textContent = products.length;
  document.getElementById('total-orders').textContent = '12';
  document.getElementById('total-revenue').textContent = '$2,450';
  document.getElementById('active-users').textContent = '156';
}

// PRODUCTS MANAGEMENT
function renderProducts() {
  const tbody = document.getElementById('products-table');
  tbody.innerHTML = '';
  
  products.forEach(product => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;"></td>
      <td>${product.name}</td>
      <td>$${product.price}</td>
      <td><span class="status-badge status-${product.status}">${product.status.toUpperCase()}</span></td>
      <td>
        <button class="action-btn" onclick="editProduct(${product.id})">Edit</button>
        <button class="action-btn delete-btn" onclick="deleteProduct(${product.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function openProductModal(editId = null) {
  const modal = document.getElementById('product-modal');
  const title = document.getElementById('modal-title');
  const form = document.getElementById('product-form');
  
  if (editId) {
    title.textContent = 'Edit Product';
    const product = products.find(p => p.id === editId);
    if (product) {
      document.getElementById('product-name').value = product.name;
      document.getElementById('product-price').value = product.price;
      document.getElementById('product-image').value = product.image;
      document.getElementById('product-status').value = product.status;
    }
  } else {
    title.textContent = 'Add Product';
    form.reset();
  }
  
  modal.classList.add('active');
}

function closeProductModal() {
  document.getElementById('product-modal').classList.remove('active');
}

document.getElementById('product-form').addEventListener('submit', function(e) {
  e.preventDefault();
  
  const productData = {
    id: Date.now(),
    name: document.getElementById('product-name').value,
    price: parseFloat(document.getElementById('product-price').value),
    image: document.getElementById('product-image').value || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
    status: document.getElementById('product-status').value
  };
  
  // Add or update product
  const editId = parseInt(this.dataset.editId);
  if (editId) {
    const index = products.findIndex(p => p.id === editId);
    if (index !== -1) {
      products[index] = productData;
    }
  } else {
    products.push(productData);
  }
  
  saveData();
  renderProducts();
  updateDashboard();
  syncMainWebsite();
  closeProductModal();
});

function editProduct(id) {
  openProductModal(id);
}

function deleteProduct(id) {
  if (confirm('Are you sure you want to delete this product?')) {
    products = products.filter(p => p.id !== id);
    saveData();
    renderProducts();
    updateDashboard();
    syncMainWebsite();
  }
}

function saveData() {
  localStorage.setItem('urbanvibe-products', JSON.stringify(products));
}

// SETTINGS
function loadSettings() {
  document.getElementById('site-title').value = settings.siteTitle;
  document.getElementById('hero-text').value = settings.heroText;
}

function saveSettings() {
  settings.siteTitle = document.getElementById('site-title').value;
  settings.heroText = document.getElementById('hero-text').value;
  localStorage.setItem('urbanvibe-settings', JSON.stringify(settings));
  syncMainWebsite();
  alert('Settings saved successfully!');
}

// SYNC WITH MAIN WEBSITE
function syncMainWebsite() {
  // Update main website's script.js products array
  const mainProducts = products
    .filter(p => p.status === 'active')
    .slice(0, 12)
    .map(p => ({
      name: p.name,
      price: p.price.toString(),
      img: p.image
    }));
  
  // This would typically make an API call to update main site
  console.log('Synced products to main website:', mainProducts);
}

// Logout
document.querySelector('.logout-btn').addEventListener('click', () => {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('admin-logged-in');
    window.location.href = '../index.html';
  }
});
