// PARTICLE SYSTEM
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();

let particles = [];

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 1;
    this.speedX = Math.random() * 0.5 - 0.25;
    this.speedY = Math.random() * 0.5 - 0.25;
  }
  
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
    if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
  }
  
  draw() {
    const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
    gradient.addColorStop(0, 'rgba(255, 94, 0, 0.6)');
    gradient.addColorStop(1, 'rgba(4, 217, 255, 0.1)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  for (let i = 0; i < 100; i++) {
    particles.push(new Particle());
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { 
    p.update(); 
    p.draw(); 
  });
  requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

window.addEventListener('resize', () => {
  resizeCanvas();
  initParticles();
});

// FLOATING ELEMENTS
function createFloats() {
  const floats = document.getElementById('floats');
  for (let i = 0; i < 15; i++) {
    const float = document.createElement('div');
    float.className = 'float-item';
    float.style.left = Math.random() * 100 + '%';
    float.style.animationDelay = Math.random() * 20 + 's';
    float.style.animationDuration = (15 + Math.random() * 10) + 's';
    floats.appendChild(float);
  }
}



async function generateProducts() {

  let response = await fetch('./server.json')
  let products = await response.json()
  const grid = document.getElementById('productGrid');
  console.log(products);
  
  for (let i = 0; i < products.length; i++) {
    const product = products[i % products.length];
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
      <div class="product-info">
        <h3>${product.name} ${Math.floor(i/6)+1}</h3>
        <div class="product-price">$${product.price}</div>
        <button class="product-btn" onClick="addToCart(${product.id})">ADD TO CART</button>
      </div>
    `;
    grid.appendChild(card);
  }
}

function addToCart(n){
  console.log(n);  
}

function scrollToProducts() {
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

// INIT
window.addEventListener('load', () => {
  createFloats();
  generateProducts();
});

// INTERSECTION OBSERVER
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
});

document.querySelectorAll('section').forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(50px)';
  section.style.transition = 'all 0.8s ease';
  observer.observe(section);
});

// FORM SUBMISSION
document.querySelector('.contact form').addEventListener('submit', function(e) {
  e.preventDefault();
  alert('Transmission sent! Welcome to the UrbanVibe community 🚀');
  this.reset();
});
