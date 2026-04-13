// ENHANCED URBANVIBE AUTHENTICATION WITH FORM VALIDATION
class UrbanVibeAuth {
  constructor() {
    this.users = JSON.parse(localStorage.getItem('urbanvibe-users')) || [];
    this.currentUser = null;
    this.validationErrors = {};
    this.init();
  }

  init() {
    this.setupParticles();
    this.setupFloatingElements();
    this.setupForms();
    this.checkExistingSession();
  }

  // FORM VALIDATION METHODS
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePassword(password) {
    return password.length >= 6 && 
           /[A-Za-z]/.test(password) && 
           /\d/.test(password);
  }

  validateName(name) {
    return name.length >= 2 && /^[a-zA-Z\s]+$/.test(name);
  }

  getFieldError(fieldId, value) {
    switch(fieldId) {
      case 'login-email':
      case 'register-email':
        return !this.validateEmail(value) ? 'Please enter valid email' : '';
      
      case 'login-password':
      case 'register-password':
        return !this.validatePassword(value) ? 'Password must be 6+ chars with letters & numbers' : '';
      
      case 'first-name':
      case 'last-name':
        return !this.validateName(value) ? 'Name must be 2+ letters only' : '';
      
      default:
        return '';
    }
  }

  // REAL-TIME VALIDATION
  setupRealTimeValidation() {
    ['login-email', 'login-password', 'register-email', 'register-password', 
     'first-name', 'last-name'].forEach(fieldId => {
      const field = document.getElementById(fieldId);
      if (field) {
        field.addEventListener('input', (e) => {
          this.clearFieldError(fieldId);
          const error = this.getFieldError(fieldId, e.target.value);
          if (error) {
            this.showFieldError(fieldId, error);
          }
        });
      }
    });

    // Confirm password validation
    const confirmPass = document.getElementById('confirm-password');
    if (confirmPass) {
      confirmPass.addEventListener('input', (e) => {
        this.clearFieldError('confirm-password');
        const pass = document.getElementById('register-password').value;
        if (e.target.value && e.target.value !== pass) {
          this.showFieldError('confirm-password', 'Passwords do not match');
        }
      });
    }
  }

  showFieldError(fieldId, message) {
    let errorEl = document.querySelector(`#error-${fieldId}`);
    if (!errorEl) {
      const field = document.getElementById(fieldId);
      errorEl = document.createElement('div');
      errorEl.id = `error-${fieldId}`;
      errorEl.className = 'error-message';
      field.parentNode.appendChild(errorEl);
    }
    errorEl.textContent = message;
    this.validationErrors[fieldId] = message;
  }

  clearFieldError(fieldId) {
    const errorEl = document.querySelector(`#error-${fieldId}`);
    if (errorEl) errorEl.remove();
    delete this.validationErrors[fieldId];
  }

  clearAllErrors() {
    Object.keys(this.validationErrors).forEach(id => this.clearFieldError(id));
    this.validationErrors = {};
  }

  // ENHANCED FORM SETUP
  setupForms() {
    this.setupRealTimeValidation();

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    if (registerForm) {
      registerForm.addEventListener('submit', (e) => this.handleRegister(e));
      
      // Terms checkbox validation
      const termsCheckbox = document.getElementById('terms');
      if (termsCheckbox) {
        termsCheckbox.addEventListener('change', () => {
          const submitBtn = registerForm.querySelector('.auth-btn.primary');
          submitBtn.disabled = !termsCheckbox.checked;
          submitBtn.style.opacity = termsCheckbox.checked ? '1' : '0.5';
        });
      }
    }
  }

  // ENHANCED LOGIN VALIDATION
  handleLogin(e) {
    e.preventDefault();
    this.clearAllErrors();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    // Field validation
    let hasErrors = false;
    if (!this.validateEmail(email)) {
      this.showFieldError('login-email', 'Please enter valid email address');
      hasErrors = true;
    }
    if (!this.validatePassword(password)) {
      this.showFieldError('login-password', 'Password must be 6+ chars with letters & numbers');
      hasErrors = true;
    }

    if (hasErrors) return;

    // Check credentials
    const hashedPassword = this.hashPassword(password);
    const user = this.users.find(u => u.email === email && u.password === hashedPassword);
    
    if (user && user.isActive) {
      this.currentUser = user;
      
      const rememberMe = document.getElementById('remember-me')?.checked;
      localStorage.setItem('urbanvibe-session', JSON.stringify({
        userId: user.id,
        email: user.email,
        role: user.role,
        rememberMe,
        timestamp: Date.now()
      }));
      
      this.showAlert('alert-success', `Welcome back, ${user.firstName}!`);
      
      setTimeout(() => {
        if (user.role === 'admin') {
          window.location.href = '../admin/';
        } else {
          window.location.href = '../index.html';
        }
      }, 1500);
    } else {
      this.showFieldError('login-email', 'Invalid email or password');
      document.getElementById('login-password').value = ''; // Clear password
    }
  }

  // ENHANCED REGISTER VALIDATION
  handleRegister(e) {
    e.preventDefault();
    this.clearAllErrors();

    const firstName = document.getElementById('first-name').value.trim();
    const lastName = document.getElementById('last-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const terms = document.getElementById('terms')?.checked;

    // Comprehensive validation
    let hasErrors = false;

    if (!this.validateName(firstName)) {
      this.showFieldError('first-name', 'First name must be 2+ letters only');
      hasErrors = true;
    }

    if (!this.validateName(lastName)) {
      this.showFieldError('last-name', 'Last name must be 2+ letters only');
      hasErrors = true;
    }

    if (!this.validateEmail(email)) {
      this.showFieldError('register-email', 'Please enter valid email address');
      hasErrors = true;
    } else if (this.users.find(u => u.email === email)) {
      this.showFieldError('register-email', 'Email already registered');
      hasErrors = true;
    }

    if (!this.validatePassword(password)) {
      this.showFieldError('register-password', 'Password: 6+ chars, letters & numbers required');
      hasErrors = true;
    }

    if (password !== confirmPassword) {
      this.showFieldError('confirm-password', 'Passwords do not match');
      hasErrors = true;
    }

    if (!terms) {
      this.showAlert('alert-error', 'You must accept Terms & Privacy Policy');
      hasErrors = true;
    }

    if (hasErrors) return;

    // Create user
    const newUser = {
      id: Date.now(),
      firstName,
      lastName,
      email,
      password: this.hashPassword(password),
      role: 'user',
      createdAt: new Date().toISOString(),
      isActive: true
    };

    this.users.push(newUser);
    localStorage.setItem('urbanvibe-users', JSON.stringify(this.users));
    
    this.showAlert('alert-success', `Welcome ${firstName}! Account created successfully.`);
    
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 2000);
  }

  hashPassword(password) {
    return btoa(password + 'urbanvibe-salt-2026');
  }

  checkExistingSession() {
    const session = localStorage.getItem('urbanvibe-session');
    if (session) {
      try {
        const sessionData = JSON.parse(session);
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;
        const user = this.users.find(u => u.id === sessionData.userId && u.isActive);
        
        if (user && (Date.now() - sessionData.timestamp < thirtyDays || sessionData.rememberMe)) {
          this.currentUser = user;
          if (user.role === 'admin') {
            window.location.href = '../admin/';
          } else {
            window.location.href = '../index.html';
          }
        } else {
          localStorage.removeItem('urbanvibe-session');
        }
      } catch (e) {
        localStorage.removeItem('urbanvibe-session');
      }
    }
  }

  showAlert(type, message) {
    const alertSuccess = document.getElementById('alert-success');
    const alertError = document.getElementById('alert-error');
    
    const alertEl = type === 'alert-success' ? alertSuccess : alertError;
    alertEl.textContent = message;
    alertEl.classList.add('show');
    
    setTimeout(() => alertEl.classList.remove('show'), 4000);
  }

  setupParticles() {
    // Same particle system as before (unchanged)
    const canvas = document.getElementById('particles');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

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

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      requestAnimationFrame(animate);
    }

    for (let i = 0; i < 100; i++) {
      particles.push(new Particle());
    }
    animate();

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }

  setupFloatingElements() {
    const container = document.getElementById('floats');
    if (!container) return;
    
    for (let i = 0; i < 12; i++) {
      const float = document.createElement('div');
      float.className = 'float-item';
      float.style.left = Math.random() * 100 + '%';
      float.style.animationDelay = Math.random() * 20 + 's';
      float.style.animationDuration = (15 + Math.random() * 10) + 's';
      container.appendChild(float);
    }
  }
}

// Global functions
function showRegister() {
  window.location.href = 'register.html';
}

function showLogin() {
  window.location.href = 'login.html';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new UrbanVibeAuth();
});
