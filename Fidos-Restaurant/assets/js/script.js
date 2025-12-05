// ==================== Image Upload Functionality ==================== //
const imageUploads = document.querySelectorAll('.image-upload');

imageUploads.forEach(upload => {
    upload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const productId = upload.id;
                const productImage = document.querySelector(`img[data-product="${productId}"]`);
                if (productImage) {
                    productImage.src = event.target.result;
                    // Save to localStorage
                    localStorage.setItem(`product-image-${productId}`, event.target.result);
                }
            };
            reader.readAsDataURL(file);
        }
    });
});

// Load saved images from localStorage on page load
window.addEventListener('load', () => {
    imageUploads.forEach(upload => {
        const productId = upload.id;
        const savedImage = localStorage.getItem(`product-image-${productId}`);
        if (savedImage) {
            const productImage = document.querySelector(`img[data-product="${productId}"]`);
            if (productImage) {
                productImage.src = savedImage;
            }
        }
    });
});

// ==================== Video Management ==================== //
let videos = [];

// Load videos from localStorage
function loadVideos() {
    const savedVideos = localStorage.getItem('reels-videos');
    if (savedVideos) {
        try {
            videos = JSON.parse(savedVideos);
            renderReels();
        } catch (e) {
            console.log('خطأ في تحميل الفيديوهات');
            videos = [];
        }
    }
}

// Save videos to localStorage
function saveVideos() {
    try {
        localStorage.setItem('reels-videos', JSON.stringify(videos));
    } catch (e) {
        console.log('لا يمكن حفظ الفيديو');
        alert('حدث خطأ في حفظ الفيديو');
    }
}

// Render reels
function renderReels() {
    const reelsGrid = document.getElementById('reelsGrid');
    reelsGrid.innerHTML = '';

    // Add default video first
    const defaultReelItem = document.createElement('div');
    defaultReelItem.className = 'reel-item';
    defaultReelItem.innerHTML = `
        <video controls width="100%" height="auto">
            <source src="assets/videos/promo.mp4" type="video/mp4">
            متصفحك لا يدعم تشغيل الفيديو
        </video>
        <button class="delete-video-btn" onclick="deleteVideo(-1)">🗑️ حذف</button>
    `;
    reelsGrid.appendChild(defaultReelItem);

    // Add saved videos
    videos.forEach((video, index) => {
        const reelItem = document.createElement('div');
        reelItem.className = 'reel-item';
        reelItem.innerHTML = `
            <video controls width="100%" height="auto">
                <source src="${video}" type="video/mp4">
                متصفحك لا يدعم تشغيل الفيديو
            </video>
            <button class="delete-video-btn" onclick="deleteVideo(${index})">🗑️ حذف</button>
        `;
        reelsGrid.appendChild(reelItem);
    });
}

// Delete video
function deleteVideo(index) {
    if (index === -1) {
        alert('لا يمكن حذف الفيديو الافتراضي');
        return;
    }
    
    if (confirm('هل تريد حذف هذا الفيديو؟')) {
        videos.splice(index, 1);
        saveVideos();
        renderReels();
    }
}

// Add video modal
const addVideoBtn = document.getElementById('addVideoBtn');
const videoModal = document.getElementById('videoModal');
const closeVideoModal = document.getElementById('closeVideoModal');
const videoForm = document.getElementById('videoForm');
const videoUrlInput = document.getElementById('videoUrl');

addVideoBtn.addEventListener('click', () => {
    videoModal.classList.add('active');
});

closeVideoModal.addEventListener('click', () => {
    videoModal.classList.remove('active');
});

document.addEventListener('click', (e) => {
    if (e.target === videoModal) {
        videoModal.classList.remove('active');
    }
});

videoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const videoUrl = videoUrlInput.value.trim();
    
    if (!videoUrl) {
        alert('يرجى إدخال رابط الفيديو');
        return;
    }

    // Validate URL
    try {
        new URL(videoUrl);
    } catch (e) {
        alert('الرابط غير صحيح. يرجى التأكد من صحة الرابط');
        return;
    }

    // Add video to array
    videos.push(videoUrl);
    saveVideos();
    renderReels();
    videoForm.reset();
    videoModal.classList.remove('active');
    alert('تم إضافة الفيديو بنجاح! الفيديو محفوظ على الويب.');
});

// Load videos on page load
loadVideos();

// ==================== Cart Management ==================== //
let cart = [];
const WHATSAPP_NUMBER = '201080058321'; // رقم الواتس بدون + وبدون 00

// Get DOM Elements
const cartIcon = document.getElementById('cartIcon');
const cartDropdown = document.getElementById('cartDropdown');
const closeCart = document.getElementById('closeCart');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const totalPrice = document.getElementById('totalPrice');
const checkoutBtn = document.getElementById('checkoutBtn');
const addButtons = document.querySelectorAll('.add-btn');
const orderModal = document.getElementById('orderModal');
const closeModal = document.getElementById('closeModal');
const orderForm = document.getElementById('orderForm');

// Toggle Cart Dropdown
cartIcon.addEventListener('click', () => {
    cartDropdown.classList.toggle('active');
});

closeCart.addEventListener('click', () => {
    cartDropdown.classList.remove('active');
});

// Close cart when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.cart-wrapper')) {
        cartDropdown.classList.remove('active');
    }
});

// Add to Cart
addButtons.forEach(button => {
    button.addEventListener('click', function(e) {
        const productCard = this.closest('.product-card');
        const productName = productCard.dataset.name;
        const productPrice = parseInt(productCard.dataset.price);

        // Add to cart array
        const existingItem = cart.find(item => item.name === productName);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                name: productName,
                price: productPrice,
                quantity: 1
            });
        }

        // Update cart display
        updateCartDisplay();

        // Show success message
        const originalText = this.textContent;
        this.textContent = '✓ تمت الإضافة';
        this.style.backgroundColor = '#27ae60';

        setTimeout(() => {
            this.textContent = originalText;
            this.style.backgroundColor = '';
        }, 2000);

        // Show cart
        cartDropdown.classList.add('active');
    });
});

// Update Cart Display
function updateCartDisplay() {
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">السلة فارغة</p>';
    } else {
        cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price} جنيه × ${item.quantity}</div>
                </div>
                <button class="cart-item-delete" onclick="removeFromCart(${index})">حذف</button>
            </div>
        `).join('');
    }

    // Update total price
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPrice.textContent = total + ' جنيه';
}

// Remove from Cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
}

// Checkout
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        alert('السلة فارغة!');
        return;
    }
    
    // Show order modal
    orderModal.classList.add('active');
    
    // Update order summary
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderSummary = cart.map(item => 
        `<div class="order-item">
            <span>${item.name}</span>
            <span>${item.price} جنيه × ${item.quantity} = ${item.price * item.quantity} جنيه</span>
        </div>`
    ).join('');
    
    document.getElementById('orderSummary').innerHTML = orderSummary;
    document.getElementById('orderTotal').textContent = total;
    
    // Close cart dropdown
    cartDropdown.classList.remove('active');
});

// Close Modal
closeModal.addEventListener('click', () => {
    orderModal.classList.remove('active');
});

document.addEventListener('click', (e) => {
    if (e.target === orderModal) {
        orderModal.classList.remove('active');
    }
});

// Submit Order with improved WhatsApp formatting
orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const customerName = document.getElementById('customerName').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const customerAddress = document.getElementById('customerAddress').value;
    
    // Prepare order message with better formatting
    let orderItemsText = '';
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        orderItemsText += `\n• ${item.name} × ${item.quantity} = ${itemTotal} جنيه`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const message = `*🍔 طلب جديد من Fido's Restaurant*

━━━━━━━━━━━━━━━━━━━━━━━━━━
*👤 بيانات العميل:*
الاسم: ${customerName}
الهاتف: ${customerPhone}
العنوان: ${customerAddress}

━━━━━━━━━━━━━━━━━━━━━━━━━━
*📋 تفاصيل الطلب:*
${orderItemsText}

━━━━━━━━━━━━━━━━━━━━━━━━━━
*💰 الإجمالي: ${total} جنيه*
━━━━━━━━━━━━━━━━━━━━━━━━━━`;
    
    // Create WhatsApp link
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    
    // Open WhatsApp
    window.open(whatsappUrl, '_blank');
    
    // Clear cart and form
    cart = [];
    updateCartDisplay();
    orderForm.reset();
    orderModal.classList.remove('active');
    
    alert('تم إرسال الطلب بنجاح! سيتم التواصل معك قريباً.');
});

// ==================== Search Functionality ==================== //
const searchInput = document.getElementById('searchInput');
const productCards = document.querySelectorAll('.product-card');

searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    
    productCards.forEach(card => {
        const productName = card.dataset.name.toLowerCase();
        if (productName.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
});

// ==================== Hamburger Menu Toggle ==================== //
const hamburger = document.getElementById('hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close menu when a link is clicked
const navLinks = document.querySelectorAll('.nav-menu a');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ==================== Smooth Scrolling ==================== //
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== Scroll Animation for Product Cards ==================== //
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

const cards = document.querySelectorAll('.product-card');
cards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// ==================== Page Load Animation ==================== //
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

document.body.style.opacity = '0.95';
document.body.style.transition = 'opacity 0.5s ease';
