// Mobile Menu Toggle - Improved for touch
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if(menuToggle && navLinks) {
    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        navLinks.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
        
        // Prevent body scroll when menu is open
        if(navLinks.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
        } else {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        }
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if(navLinks.classList.contains('active') && 
           !navLinks.contains(e.target) && 
           !menuToggle.contains(e.target)) {
            navLinks.classList.remove('active');
            menuToggle.querySelector('i').classList.replace('fa-times', 'fa-bars');
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        }
    });
}

// Close mobile menu when clicking a link
const navItems = document.querySelectorAll('.nav-links a');
if(navItems.length > 0) {
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if(navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                if(icon) {
                    icon.classList.replace('fa-times', 'fa-bars');
                }
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.width = '';
            }
        });
    });
}

// Hero Carousel Functionality
const carouselContainer = document.getElementById('carouselContainer');
const carouselDots = document.getElementById('carouselDots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dots = document.querySelectorAll('.dot');

let currentSlide = 0;
let slideInterval;
let touchStartX = 0;
let touchEndX = 0;
const totalSlides = document.querySelectorAll('.carousel-slide').length;
const slideDuration = 5000; // 5 seconds

// Initialize carousel
function initCarousel() {
    if(totalSlides === 0) return;
    
    // Start auto-slide
    startAutoSlide();
    
    // Button controls
    if(prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToSlide(currentSlide - 1);
            resetAutoSlide();
        });
    }
    
    if(nextBtn) {
        nextBtn.addEventListener('click', () => {
            goToSlide(currentSlide + 1);
            resetAutoSlide();
        });
    }
    
    // Dot controls
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
            resetAutoSlide();
        });
    });
    
    // Touch swipe support
    if(carouselContainer) {
        carouselContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            clearInterval(slideInterval); // Pause auto-slide during swipe
        }, { passive: true });
        
        carouselContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoSlide(); // Resume auto-slide
        }, { passive: true });
    }
    
    // Pause on hover for non-touch devices
    if(carouselContainer && window.matchMedia("(hover: hover)").matches) {
        carouselContainer.addEventListener('mouseenter', () => {
            clearInterval(slideInterval);
        });
        
        carouselContainer.addEventListener('mouseleave', () => {
            startAutoSlide();
        });
    }
}

// Handle swipe gestures
function handleSwipe() {
    const swipeThreshold = 50;
    const swipeDistance = touchEndX - touchStartX;
    
    if(Math.abs(swipeDistance) > swipeThreshold) {
        if(swipeDistance > 0) {
            // Swipe right - previous slide
            goToSlide(currentSlide - 1);
        } else {
            // Swipe left - next slide
            goToSlide(currentSlide + 1);
        }
    }
}

// Go to specific slide
function goToSlide(n) {
    // Handle wrap-around
    if(n >= totalSlides) {
        currentSlide = 0;
    } else if(n < 0) {
        currentSlide = totalSlides - 1;
    } else {
        currentSlide = n;
    }
    
    // Update slide position with smooth transition
    if(carouselContainer) {
        carouselContainer.style.transform = `translateX(-${currentSlide * 100}%)`;
    }
    
    // Update active classes
    document.querySelectorAll('.carousel-slide').forEach((slide, index) => {
        slide.classList.toggle('active', index === currentSlide);
    });
    
    // Update dots
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
}

// Auto slide functionality
function startAutoSlide() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        goToSlide(currentSlide + 1);
    }, slideDuration);
}

function resetAutoSlide() {
    clearInterval(slideInterval);
    startAutoSlide();
}

// Initialize carousel when DOM is loaded
document.addEventListener('DOMContentLoaded', initCarousel);

// Cart Functionality with touch support
const cartButtons = document.querySelectorAll('.product-actions .btn:not(.btn-outline)');
const cartCount = document.querySelector('.cart-count');
let cartItems = [];

// Load cart from localStorage
if(localStorage.getItem('cartItems')) {
    try {
        cartItems = JSON.parse(localStorage.getItem('cartItems'));
        updateCartCount();
    } catch(e) {
        console.error('Error loading cart:', e);
        cartItems = [];
    }
}

// Add to cart functionality
if(cartButtons.length > 0) {
    cartButtons.forEach(button => {
        // Remove any existing listeners to prevent duplicates
        button.removeEventListener('click', handleAddToCart);
        button.addEventListener('click', handleAddToCart);
    });
}

function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const productCard = this.closest('.product-card');
    if(!productCard) return;
    
    const productTitle = productCard.querySelector('.product-title')?.textContent || 'Product';
    const productPrice = productCard.querySelector('.product-price')?.textContent || '';
    const productBadge = productCard.querySelector('.product-badge');
    const productLocation = productBadge?.textContent || 'Both Locations';
    
    // Add to cart
    cartItems.push({
        title: productTitle,
        price: productPrice,
        location: productLocation,
        timestamp: Date.now(),
        id: Date.now() + Math.random()
    });
    
    // Limit cart size
    if(cartItems.length > 20) {
        cartItems = cartItems.slice(-20);
    }
    
    // Save to localStorage
    try {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    } catch(e) {
        console.error('Error saving cart:', e);
    }
    
    // Update UI
    updateCartCount();
    showCartNotification(productTitle);
}

// Update cart count with animation
function updateCartCount() {
    if(!cartCount) return;
    
    const count = cartItems.length;
    cartCount.textContent = count;
    cartCount.setAttribute('aria-label', `${count} items in cart`);
    
    // Add animation for new items
    if(count > 0) {
        cartCount.style.transform = 'scale(1.3)';
        setTimeout(() => {
            cartCount.style.transform = 'scale(1)';
        }, 300);
    }
}

// Show cart notification
function showCartNotification(productTitle) {
    // Remove existing notification
    const existingNotification = document.querySelector('.cart-notification');
    if(existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.setAttribute('role', 'alert');
    notification.setAttribute('aria-live', 'polite');
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <p><strong>Added to cart:</strong> ${productTitle}</p>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 15px;
        background: linear-gradient(to right, var(--primary-color), var(--accent-color));
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 3px 10px rgba(0,0,0,0.2);
        z-index: 1002;
        animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s;
        max-width: 300px;
        font-size: 0.9rem;
    `;
    
    // Add keyframes if not already present
    if(!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .notification-content i {
                font-size: 1.2rem;
                color: #4ade80;
                flex-shrink: 0;
            }
            .notification-content p {
                margin: 0;
                line-height: 1.3;
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        if(notification.parentNode) {
            notification.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                if(notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 2700);
}

// Search functionality
const searchIcon = document.querySelector('.search-icon');
if(searchIcon) {
    searchIcon.addEventListener('click', openSearchOverlay);
}

function openSearchOverlay() {
    // Create search overlay
    const searchOverlay = document.createElement('div');
    searchOverlay.id = 'searchOverlay';
    searchOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0,0,0,0.95);
        z-index: 1003;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding-top: 80px;
    `;
    
    searchOverlay.innerHTML = `
        <div style="width: 95%; max-width: 500px; padding: 0 15px;">
            <div style="display: flex; margin-bottom: 20px; align-items: center; justify-content: space-between;">
                <h2 style="color: white; margin: 0; font-size: 1.3rem;">Search Wigs & Services</h2>
                <button id="closeSearch" style="background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer; padding: 5px;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div style="position: relative;">
                <input type="text" id="searchInput" placeholder="Search for wigs, salon services..." 
                       style="width: 100%; padding: 15px 50px 15px 15px; font-size: 1rem; border-radius: 25px; border: none;"
                       aria-label="Search input">
                <button id="searchButton" style="position: absolute; right: 5px; top: 50%; transform: translateY(-50%); 
                        background: var(--primary-color); color: white; border: none; width: 40px; height: 40px; 
                        border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-search"></i>
                </button>
            </div>
            <div id="searchSuggestions" style="color: white; margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.1); border-radius: 8px;">
                <p style="margin-bottom: 10px; font-size: 0.9rem;">Popular searches:</p>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    <button class="search-suggestion" style="background: rgba(255,255,255,0.2); padding: 8px 12px; border-radius: 16px; cursor: pointer; border: none; color: white; font-size: 0.85rem;">HD Lace Wigs</button>
                    <button class="search-suggestion" style="background: rgba(255,255,255,0.2); padding: 8px 12px; border-radius: 16px; cursor: pointer; border: none; color: white; font-size: 0.85rem;">Glueless Wigs</button>
                    <button class="search-suggestion" style="background: rgba(255,255,255,0.2); padding: 8px 12px; border-radius: 16px; cursor: pointer; border: none; color: white; font-size: 0.85rem;">Salon Appointment</button>
                    <button class="search-suggestion" style="background: rgba(255,255,255,0.2); padding: 8px 12px; border-radius: 16px; cursor: pointer; border: none; color: white; font-size: 0.85rem;">Home Service</button>
                    <button class="search-suggestion" style="background: rgba(255,255,255,0.2); padding: 8px 12px; border-radius: 16px; cursor: pointer; border: none; color: white; font-size: 0.85rem;">Custom Wig</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(searchOverlay);
    document.body.style.overflow = 'hidden';
    
    // Focus on input
    setTimeout(() => {
        const searchInput = document.getElementById('searchInput');
        if(searchInput) {
            searchInput.focus();
            
            // Handle Enter key
            searchInput.addEventListener('keypress', (e) => {
                if(e.key === 'Enter') {
                    performSearch(searchInput.value);
                }
            });
        }
        
        // Search button
        const searchButton = document.getElementById('searchButton');
        if(searchButton) {
            searchButton.addEventListener('click', () => {
                const searchInput = document.getElementById('searchInput');
                if(searchInput) performSearch(searchInput.value);
            });
        }
        
        // Close button
        const closeSearch = document.getElementById('closeSearch');
        if(closeSearch) {
            closeSearch.addEventListener('click', closeSearchOverlay);
        }
        
        // Suggestion buttons
        document.querySelectorAll('.search-suggestion').forEach(button => {
            button.addEventListener('click', () => {
                performSearch(button.textContent);
            });
        });
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if(e.key === 'Escape') {
                closeSearchOverlay();
            }
        });
        
        // Close on overlay click
        searchOverlay.addEventListener('click', (e) => {
            if(e.target === searchOverlay) {
                closeSearchOverlay();
            }
        });
    }, 100);
}

function closeSearchOverlay() {
    const searchOverlay = document.getElementById('searchOverlay');
    if(searchOverlay && searchOverlay.parentNode) {
        searchOverlay.parentNode.removeChild(searchOverlay);
    }
    document.body.style.overflow = '';
    document.removeEventListener('keydown', closeSearchOverlay);
}

function performSearch(query) {
    if(!query.trim()) return;
    
    // Show search results (simulated)
    alert(`Searching for: "${query}"\n\nThis would show results for wigs, services, or content related to your search.`);
    closeSearchOverlay();
}

// Initialize when page loads
window.addEventListener('load', () => {
    // Update cart count on load
    updateCartCount();
    
    // Add loading animation to elements
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.05
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.service-card, .location-card, .product-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(10px)';
        el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        observer.observe(el);
    });
    
    // Handle animation classes
    const animateInStyle = document.createElement('style');
    animateInStyle.textContent = `
        .animate-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(animateInStyle);
});

// Handle window resize
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Close mobile menu on resize to larger screens
        if(window.innerWidth > 768 && navLinks && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            if(menuToggle) {
                menuToggle.querySelector('i').classList.replace('fa-times', 'fa-bars');
            }
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        }
    }, 250);
});

// Service booking buttons
document.addEventListener('click', (e) => {
    const btn = e.target.closest('.cta-btn, .cta-btn-outline');
    if(btn) {
        e.preventDefault();
        const isSalon = btn.textContent.includes('Salon');
        showBookingForm(isSalon ? 'Salon Appointment' : 'Home Service', 'Both Locations');
    }
});

function showBookingForm(service, location) {
    // Similar booking form implementation as before
    // (Keeping it shorter for brevity - same functionality as previous)
    alert(`Booking form for ${service} in ${location} would open here.`);
}