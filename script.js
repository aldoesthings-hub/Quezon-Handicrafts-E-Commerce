function initializeHeroSlider() {
    let nextBtn = document.querySelector('.next');
    let prevBtn = document.querySelector('.prev');

    let slider = document.querySelector('.slider');
    let sliderList = slider.querySelector('.slider .list');
    let thumbnail = document.querySelector('.slider .thumbnail');
    let thumbnailItems = thumbnail.querySelectorAll('.item');

    thumbnail.appendChild(thumbnailItems[0]);

    // Function for next click
    nextBtn.onclick = function() {
        moveSlider('next');
    }

    // Function for prev click
    prevBtn.onclick = function() {
        moveSlider('prev');
    }

    function moveSlider(direction) {
        let sliderItems = sliderList.querySelectorAll('.item');
        let thumbnailItems = document.querySelectorAll('.thumbnail .item');

        if(direction === 'next'){
            sliderList.appendChild(sliderItems[0]);
            thumbnail.appendChild(thumbnailItems[0]);
            slider.classList.add('next');
        } else {
            sliderList.prepend(sliderItems[sliderItems.length - 1]);
            thumbnail.prepend(thumbnailItems[thumbnailItems.length - 1]);
            slider.classList.add('prev');
        }


        slider.addEventListener('animationend', function() {
            if(direction === 'next'){
                slider.classList.remove('next');
            } else {
                slider.classList.remove('prev');
            }
        }, {once: true});
    }

    // Autoplay logic
    let runNextAuto = setTimeout(() => {
        nextBtn.click();
    }, 7000);

    function resetAutoplay() {
        clearTimeout(runNextAuto);
        runNextAuto = setTimeout(() => {
            nextBtn.click();
        }, 7000);
    }

    nextBtn.addEventListener('click', resetAutoplay);
    prevBtn.addEventListener('click', resetAutoplay);
}

document.addEventListener("DOMContentLoaded", function() {
    if (document.querySelector('.slider')) {
        initializeHeroSlider();
    }
});

function initializeHandicraftsCarousel() {
    const wrapper = document.querySelector("#our-handicrafts .wrapper");
    const carousel = document.querySelector("#our-handicrafts .carousel");
    if(!wrapper || !carousel) return;
    const firstCardWidth = carousel.querySelector(".card").offsetWidth;
    const arrowBtns = document.querySelectorAll("#our-handicrafts .wrapper i");
    const carouselChildrens = [...carousel.children];
    let isDragging = false, isAutoPlay = true, startX, startScrollLeft, timeoutId;

    // Get the number of cards that can fit in the carousel at once
    let cardPerView = Math.round(carousel.offsetWidth / firstCardWidth);

    // Insert copies of the last few cards to beginning of carousel for infinite scrolling
    carouselChildrens.slice(-cardPerView).reverse().forEach(card => {
        carousel.insertAdjacentHTML("afterbegin", card.outerHTML);
    });

    // Insert copies of the first few cards to end of carousel for infinite scrolling
    carouselChildrens.slice(0, cardPerView).forEach(card => {
        carousel.insertAdjacentHTML("beforeend", card.outerHTML);
    });

    // Scroll the carousel at appropriate position to hide first few duplicate cards on Firefox
    carousel.classList.add("no-transition");
    carousel.scrollLeft = carousel.offsetWidth;
    carousel.classList.remove("no-transition");

    // Add event listeners for the arrow buttons to scroll the carousel left and right
    arrowBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            carousel.scrollLeft += btn.id == "left-handicrafts" ? -firstCardWidth : firstCardWidth;
        });
    });

    const dragStart = (e) => {
        isDragging = true;
        carousel.classList.add("dragging");
        // Records the initial cursor and scroll position of the carousel
        startX = e.pageX;
        startScrollLeft = carousel.scrollLeft;
    }

    const dragging = (e) => {
        if(!isDragging) return; // if isDragging is false return from here
        // Updates the scroll position of the carousel based on the cursor movement
        carousel.scrollLeft = startScrollLeft - (e.pageX - startX);
    }

    const dragStop = () => {
        isDragging = false;
        carousel.classList.remove("dragging");
    }

    const infiniteScroll = () => {
        // If the carousel is at the beginning, scroll to the end
        if(carousel.scrollLeft === 0) {
            carousel.classList.add("no-transition");
            carousel.scrollLeft = carousel.scrollWidth - (2 * carousel.offsetWidth);
            carousel.classList.remove("no-transition");
        }
        // If the carousel is at the end, scroll to the beginning
        else if(Math.ceil(carousel.scrollLeft) === carousel.scrollWidth - carousel.offsetWidth) {
            carousel.classList.add("no-transition");
            carousel.scrollLeft = carousel.offsetWidth;
            carousel.classList.remove("no-transition");
        }
        // Clear existing timeout & start autoplay if mouse is not hovering over carousel
        clearTimeout(timeoutId);
        if(!wrapper.matches(":hover")) autoPlay();
    }

    const autoPlay = () => {
        if(window.innerWidth < 800 || !isAutoPlay) return; // Return if window is smaller than 800 or isAutoPlay is false
        // Autoplay the carousel after every 2500 ms
        timeoutId = setTimeout(() => carousel.scrollLeft += firstCardWidth, 2500);
    }

    autoPlay();
    carousel.addEventListener("mousedown", dragStart);
    carousel.addEventListener("mousemove", dragging);
    document.addEventListener("mouseup", dragStop);
    carousel.addEventListener("scroll", infiniteScroll);
    wrapper.addEventListener("mouseenter", () => clearTimeout(timeoutId));
    wrapper.addEventListener("mouseleave", autoPlay);
}

// Call the function to initialize the handicrafts carousel when the page loads
document.addEventListener("DOMContentLoaded", initializeHandicraftsCarousel);


function initializeOurProductsCarousel() {
    const wrapper = document.querySelector("#our-products .wrapper");
    const carousel = document.querySelector("#our-products .carousel");
    if(!wrapper || !carousel) return;
    const firstCardWidth = carousel.querySelector(".card").offsetWidth;
    const arrowBtns = document.querySelectorAll("#our-products .wrapper i");
    const carouselChildrens = [...carousel.children];
    let isDragging = false, isAutoPlay = true, startX, startScrollLeft, timeoutId;

    // Get the number of cards that can fit in the carousel at once
    let cardPerView = Math.round(carousel.offsetWidth / firstCardWidth);

    // Insert copies of the last few cards to beginning of carousel for infinite scrolling
    carouselChildrens.slice(-cardPerView).reverse().forEach(card => {
        carousel.insertAdjacentHTML("afterbegin", card.outerHTML);
    });

    carouselChildrens.slice(0, cardPerView).forEach(card => {
        carousel.insertAdjacentHTML("beforeend", card.outerHTML);
    });

    // Scroll the carousel at the appropriate position to hide the first few duplicate cards on Firefox
    carousel.classList.add("no-transition");
    carousel.scrollLeft = carousel.offsetWidth;
    carousel.classList.remove("no-transition");

    // Add event listeners for the arrow buttons to scroll the carousel left and right
    arrowBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            carousel.scrollLeft += btn.id == "left-our-products" ? -firstCardWidth : firstCardWidth;
        });
    });

    const dragStart = (e) => {
        isDragging = true;
        carousel.classList.add("dragging");
        // Records the initial cursor and scroll position of the carousel
        startX = e.pageX;
        startScrollLeft = carousel.scrollLeft;
    }

    const dragging = (e) => {
        if(!isDragging) return; // if isDragging is false, return from here
        // Updates the scroll position of the carousel based on the cursor movement
        carousel.scrollLeft = startScrollLeft - (e.pageX - startX);
    }

    const dragStop = () => {
        isDragging = false;
        carousel.classList.remove("dragging");
    }

    const infiniteScroll = () => {
        // If the carousel is at the beginning, scroll to the end
        if(carousel.scrollLeft === 0) {
            carousel.classList.add("no-transition");
            carousel.scrollLeft = carousel.scrollWidth - (2 * carousel.offsetWidth);
            carousel.classList.remove("no-transition");
        }
        // If the carousel is at the end, scroll to the beginning
        else if(Math.ceil(carousel.scrollLeft) === carousel.scrollWidth - carousel.offsetWidth) {
            carousel.classList.add("no-transition");
            carousel.scrollLeft = carousel.offsetWidth;
            carousel.classList.remove("no-transition");
        }
        // Clear existing timeout & start autoplay if mouse is not hovering over carousel
        clearTimeout(timeoutId);
        if(!wrapper.matches(":hover")) autoPlay();
    }

    const autoPlay = () => {
        if(window.innerWidth < 800 || !isAutoPlay) return; // Return if the window is smaller than 800 or isAutoPlay is false
        // Autoplay the carousel after every 2500 ms
        timeoutId = setTimeout(() => carousel.scrollLeft += firstCardWidth, 2500);
    }

    autoPlay();
    carousel.addEventListener("mousedown", dragStart);
    carousel.addEventListener("mousemove", dragging);
    document.addEventListener("mouseup", dragStop);
    carousel.addEventListener("scroll", infiniteScroll);
    wrapper.addEventListener("mouseenter", () => clearTimeout(timeoutId));
    wrapper.addEventListener("mouseleave", autoPlay);
}

// Call the function to initialize the Our Products carousel when the page loads
document.addEventListener("DOMContentLoaded", initializeOurProductsCarousel);

document.addEventListener("DOMContentLoaded", function () {
    const sidebar = document.querySelector(".sidebar");
    const cartSidebar = document.querySelector(".cart-sidebar");
    const sidebarToggle = document.querySelector(".sidebar-toggle");
    const cartSidebarIcon = document.querySelector(".cart-sidebar-icon");
    const body = document.querySelector("body");

    // Create or find overlay
    let overlay = document.querySelector(".sidebar-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "sidebar-overlay";
        document.body.appendChild(overlay);
    }

    function toggleSidebar(show) {
        if (!sidebar) return;
        if (show === undefined) show = !body.classList.contains("sidebar-open");
        const icon = sidebarToggle ? sidebarToggle.querySelector("i") : null;

        if (show) {
            body.classList.add("sidebar-open");
            if (overlay) overlay.classList.add("active");
            if (cartSidebar) cartSidebar.classList.remove("open"); // Close cart if menu opens
            if (icon) {
                icon.classList.remove("fa-bars");
                icon.classList.add("fa-times");
            }
        } else {
            body.classList.remove("sidebar-open");
            if (!cartSidebar || !cartSidebar.classList.contains("open")) {
                if (overlay) overlay.classList.remove("active");
            }
            if (icon) {
                icon.classList.remove("fa-times");
                icon.classList.add("fa-bars");
            }
        }
    }

    function toggleCart(show) {
        if (!cartSidebar) return;
        if (show === undefined) show = !cartSidebar.classList.contains("open");
        
        if (show) {
            cartSidebar.classList.add("open");
            body.classList.add("cart-open");
            if (overlay) overlay.classList.add("active");
            body.classList.remove("sidebar-open"); // Close menu if cart opens
            if (typeof updateTotalPrice === 'function') updateTotalPrice();
        } else {
            cartSidebar.classList.remove("open");
            body.classList.remove("cart-open");
            if (!body.classList.contains("sidebar-open")) {
                if (overlay) overlay.classList.remove("active");
            }
        }
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", function (e) {
            e.stopPropagation();
            toggleSidebar();
        });
    }

    if (cartSidebarIcon) {
        cartSidebarIcon.addEventListener("click", function (e) {
            e.stopPropagation();
            const currentPage = window.location.pathname.split("/").pop();
            if (currentPage !== 'checkout.html') {
                toggleCart();
            }
        });
    }

    const closeCartBtn = document.querySelector('.close-cart');
    if (closeCartBtn) {
        closeCartBtn.addEventListener("click", function () {
            toggleCart(false);
        });
    }

    overlay.addEventListener("click", function () {
        toggleSidebar(false);
        toggleCart(false);
    });

    document.addEventListener("click", function (event) {
        if (sidebar && !sidebar.contains(event.target) && sidebarToggle && !sidebarToggle.contains(event.target)) {
            toggleSidebar(false);
        }
        if (cartSidebar && !cartSidebar.contains(event.target) && cartSidebarIcon && !cartSidebarIcon.contains(event.target)) {
            toggleCart(false);
        }
    });

    // Prevent clicks inside sidebars from closing them
    if (sidebar) sidebar.addEventListener("click", (e) => e.stopPropagation());
    if (cartSidebar) cartSidebar.addEventListener("click", (e) => e.stopPropagation());
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', function () {
        document.querySelectorAll('.sidebar a').forEach(link => link.classList.remove('active'));
        this.classList.add('active');
    });
});

document.addEventListener('DOMContentLoaded', function() {
    const searchTrigger = document.querySelector('.search-trigger');
    const searchWrapper = document.querySelector('.search-input-wrapper');
    const searchBar = document.querySelector('.search-bar');

    if (searchBar) {
        // Add event listener for live product filtering
        searchBar.addEventListener('input', function() {
            const searchTerm = searchBar.value.toLowerCase().trim();
            const productCards = document.querySelectorAll('.product-card');
            
            if (productCards.length > 0) {
                productCards.forEach(card => {
                    const productName = card.getAttribute('data-name') ? card.getAttribute('data-name').toLowerCase() : '';
                    const productDesc = card.getAttribute('data-description') ? card.getAttribute('data-description').toLowerCase() : '';
                    
                    if (searchTerm === '') {
                        card.style.display = '';
                    } else {
                        if (productName.includes(searchTerm) || productDesc.includes(searchTerm)) {
                            card.style.display = '';
                        } else {
                            card.style.display = 'none';
                        }
                    }
                });
                
                // Hide pagination when performing a search
                const pagination = document.querySelector('.pagination');
                if (pagination) {
                    if (searchTerm !== '') {
                        pagination.style.display = 'none';
                    } else {
                        pagination.style.display = '';
                        // Trigger click on active page or page 1 to restore pagination view
                        if (typeof $ !== 'undefined') {
                            const activePage = $('.pagination a.active').length ? $('.pagination a.active') : $('.pagination a.page-number').first();
                            if (activePage.length) {
                                activePage.click();
                            }
                        }
                    }
                }
            }
        });

        // Add event listener to handle search functionality navigation
        searchBar.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                const searchText = searchBar.value.trim().toLowerCase();
                if (searchText === 'home') {
                    window.location.href = 'index.html'; // Replace with the actual URL of your Home page
                } else if (searchText === 'products' || searchText === 'product') {
                    window.location.href = 'view_all_products.html'; // Redirect to View All Products page
                } else if (searchText === 'contact' || searchText === 'contact us') {
                    window.location.href = 'contact.html'; // Replace with the actual URL of your Contact page
                } else if (searchText === 'about' || searchText === 'about us') {
                    window.location.href = 'about.html'; // Replace with the actual URL of your About page
                } else if (searchText === 'basket' || searchText === 'baskets' || searchText === 'basket crafts' || searchText === 'bags' || searchText === 'bag') {
                    window.location.href = 'view_all_products.html?category=Baskets and Bags';
                } else if (searchText === 'furniture' || searchText === 'furnitures' || searchText === 'furniture crafts') {
                    window.location.href = 'view_all_products.html?category=Furnitures';
                } else if (searchText === 'handmade fan' || searchText === 'handmade fans' || searchText === 'fan' || searchText === 'fans') {
                    window.location.href = 'view_all_products.html?category=Handmade Fan';
                } else if (searchText === 'handmade hat' || searchText === 'handmade hats' || searchText === 'hat' || searchText === 'hats' || searchText === 'handmade sumbrero' || searchText === 'sumbrero') {
                    window.location.href = 'view_all_products.html?category=Hats (Sumbrero)';
                } else if (searchText !== '') {
                    // Navigate to view all products page with search parameter if it's a specific product search
                    window.location.href = 'view_all_products.html?search=' + encodeURIComponent(searchText);
                }
            }
        });
    }

    // Add event listener to the document to close search bar when clicking outside
    document.addEventListener('click', function(event) {
        if (searchBar && searchIcon && !searchBar.contains(event.target) && !searchIcon.contains(event.target)) {
            searchBar.style.width = '0';
            searchBar.style.opacity = '0';
            searchBar.style.transition = 'width 0.3s ease-in-out, opacity 0.3s ease-in-out';
            setTimeout(function() {
                searchBar.style.display = 'none';
            }, 300); // Delay the hiding of the search bar after the transition ends
        }
    });

    // Trigger initial search if parameter exists in URL
    const urlParams = new URLSearchParams(window.location.search);
    const initialSearch = urlParams.get('search');
    if (initialSearch && searchBar) {
        searchBar.value = initialSearch;
        if (searchBar.style.display === 'none' || searchBar.style.width === '0px' || searchBar.style.width === '') {
            searchBar.style.display = 'block';
            searchBar.style.width = '200px';
            searchBar.style.opacity = '1';
        }
        setTimeout(() => searchBar.dispatchEvent(new Event('input')), 50);
    }

});


/*products.html */
document.addEventListener("DOMContentLoaded", function () {
    const currentPage = window.location.pathname.split("/").pop();

    window.initCartButtons = function() {
        const productCards = document.querySelectorAll(".product-card");
        productCards.forEach(function (card) {
            const quickViewBtn = card.querySelector(".quick-view-btn");
            if(quickViewBtn && quickViewBtn.hasAttribute('data-initialized')) return;
            if(quickViewBtn) quickViewBtn.setAttribute('data-initialized', 'true');
            
            const productImage = card.querySelector(".image-container img");
            const productName = card.getAttribute("data-name");
            const productPrice = card.getAttribute("data-price");
            const productDescription = card.getAttribute("data-description");

            if (quickViewBtn) {
                quickViewBtn.addEventListener("click", function () {
                    openQuickView(productName, productPrice, productDescription, productImage.src);
                });
            }

            const addToCartBtn = card.querySelector(".add-to-cart-btn");
            if (addToCartBtn) {
                addToCartBtn.addEventListener("click", function () {
                    addToCart(card);
                });
            }
        });
    };
    
    initCartButtons();

    function openQuickView(name, price, description, imageSrc) {
        const modalOverlay = document.createElement("div");
        modalOverlay.classList.add("quick-view-overlay");

        const modalContent = document.createElement("div");
        modalContent.classList.add("quick-view-content");

        const productImageElem = document.createElement("img");
        productImageElem.classList.add("product-image");
        productImageElem.src = imageSrc;
        productImageElem.alt = name;

        const productDetails = document.createElement("div");
        productDetails.classList.add("product-details");

        const productNameElem = document.createElement("h3");
        productNameElem.classList.add("product-name");
        productNameElem.textContent = name;

        const productPriceElem = document.createElement("div");
        productPriceElem.classList.add("price");
        productPriceElem.classList.add("product-price");
        productPriceElem.textContent = `₱${price}`;

        const productDescriptionElem = document.createElement("p");
        productDescriptionElem.classList.add("product-description");
        productDescriptionElem.textContent = description;

        const buyNowBtn = document.createElement("button");
        buyNowBtn.classList.add("buy-now-btn");
        buyNowBtn.textContent = "Buy Now";

        const messageBtn = document.createElement("button");
        messageBtn.classList.add("message-seller-btn");
        messageBtn.textContent = "Message Seller";
        messageBtn.addEventListener("click", function() {
            window.location.href = 'contact.html?product=' + encodeURIComponent(name);
        });

        const closeButton = document.createElement("button");
        closeButton.classList.add("quick-view-close");
        closeButton.innerHTML = "&times;";

        buyNowBtn.addEventListener("click", function () {
            // Check if already in cart
            const existingProduct = cart.find(item => item.name === name);
            if (existingProduct) {
                existingProduct.quantity += 1;
            } else {
                cart.push({
                    name: name,
                    price: parseFloat(price.toString().replace(/,/g, '')),
                    description: description,
                    image: imageSrc,
                    quantity: 1
                });
            }
            saveCart();
            renderCartItems();
            updateTotalPrice();
            
            if (window.showToast) window.showToast(`${name} added to cart!`, 'success');
            
            modalOverlay.remove();
        });

        closeButton.addEventListener("click", function () {
            modalOverlay.remove();
        });

        modalContent.appendChild(productImageElem);
        productDetails.appendChild(productNameElem);
        productDetails.appendChild(productPriceElem);
        productDetails.appendChild(productDescriptionElem);
        productDetails.appendChild(buyNowBtn);
        productDetails.appendChild(messageBtn);
        modalContent.appendChild(productDetails);
        modalContent.appendChild(closeButton);

        modalOverlay.appendChild(modalContent);
        document.body.appendChild(modalOverlay);

        modalOverlay.addEventListener("click", function (event) {
            if (event.target === modalOverlay) {
                modalOverlay.remove();
            }
        });

        modalOverlay.style.display = "flex";
    }

    const cartSidebarIcon = document.querySelector('.cart-sidebar-icon');
    const cartSidebar = document.querySelector('.cart-sidebar');
    const cartItemsContainer = document.querySelector('.cart-items');
    const totalPriceElement = document.querySelector('.total-price');
    const cartCountElement = document.querySelector('.cart-count');

    let cart = [];

    function loadCart() {
        const cartData = localStorage.getItem('cart');
        if (cartData) {
            cart = JSON.parse(cartData).filter(product => product && product.name && product.price && product.image);
            updateCartCount();
        }
    }

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
    }

    function addToCart(product) {
        if (!product) return;
        const productName = product.getAttribute('data-name') || (product.querySelector('.product-card') ? product.querySelector('.product-card').getAttribute('data-name') : null);
        if (!productName) return;
        
        const productPrice = parseFloat(product.getAttribute('data-price')) || (product.querySelector('.product-card') ? parseFloat(product.querySelector('.product-card').getAttribute('data-price')) : 0);
        const productDescription = product.getAttribute('data-description') || (product.querySelector('.product-card') ? product.querySelector('.product-card').getAttribute('data-description') : '');
        const productImage = (product.querySelector('img') ? product.querySelector('img').src : '') || (product.querySelector('.product-card img') ? product.querySelector('.product-card img').src : '');

        const existingProduct = cart.find(item => item.name === productName);

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            cart.push({
                name: productName,
                price: productPrice,
                description: productDescription,
                image: productImage,
                quantity: 1
            });
        }

        saveCart();
        renderCartItems();
        updateTotalPrice();
        
        if (window.showToast) window.showToast(`${productName} added to cart!`, 'success');
    }

    function updateCartCount() {
        if (!cartCountElement) return;
        const totalQuantity = cart.reduce((total, item) => total + parseInt(item.quantity || 0, 10), 0);
        cartCountElement.textContent = totalQuantity;
    }

    function renderCartItems() {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';

        cart.forEach(product => {
            const cartItem = document.createElement('div');
            cartItem.classList.add('cart-item');

            cartItem.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div class="item-details">
                    <h4>${product.name}</h4>
                    <p class="product-description">${product.description}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn minus">-</button>
                        <span class="quantity">${product.quantity}</span>
                        <button class="quantity-btn plus">+</button>
                    </div>
                    <p>₱${(product.price * product.quantity).toFixed(2)}</p>
                </div>
                <button class="delete-btn">&times;</button>
            `;

            cartItem.querySelector('.minus').addEventListener('click', () => {
                if (product.quantity > 1) {
                    product.quantity--;
                    saveCart();
                    renderCartItems();
                    updateTotalPrice();
                }
            });

            cartItem.querySelector('.plus').addEventListener('click', () => {
                product.quantity++;
                saveCart();
                renderCartItems();
                updateTotalPrice();
            });

            cartItem.querySelector('.delete-btn').addEventListener('click', () => {
                const productName = cartItem.querySelector('h4').textContent;
                const existingProductIndex = cart.findIndex(item => item.name === productName);

                if (existingProductIndex !== -1) {
                    cart.splice(existingProductIndex, 1);
                    saveCart();
                    renderCartItems();
                    updateTotalPrice();
                }
            });

            cartItemsContainer.appendChild(cartItem);
        });

        updateCartItemsContainerHeight();
    }

    function updateCartItemsContainerHeight() {
        if (!cartItemsContainer) return;
        if (cart.length === 0) {
            cartItemsContainer.style.height = 'auto';
        } else {
            cartItemsContainer.style.height = 'calc(100% - 100px)';
        }
    }

    function updateTotalPrice() {
        if (!totalPriceElement) return;
        const totalPrice = cart.reduce((total, product) => {
            return total + product.price * product.quantity;
        }, 0);

        totalPriceElement.innerHTML = `Total: ₱${totalPrice.toFixed(2)}`;

        // Remove previous checkout button listener
        const previousCheckoutBtn = document.querySelector('.checkout-btn');
        if (previousCheckoutBtn) {
            previousCheckoutBtn.removeEventListener('click', checkoutHandler);
            totalPriceElement.removeChild(previousCheckoutBtn);
        }

        // Create new checkout button with redirection
        const checkoutBtn = document.createElement('button');
        checkoutBtn.classList.add('checkout-btn');
        checkoutBtn.textContent = 'Checkout';

        // Disable checkout button if cart is empty
        if (cart.length === 0) {
            checkoutBtn.disabled = true;
        } else {
            checkoutBtn.disabled = false;
            checkoutBtn.addEventListener('click', checkoutHandler);
        }

        totalPriceElement.appendChild(checkoutBtn);
    }

    function checkoutHandler() {
        // Data is securely saved natively in localStorage, so just switch pages
        window.location.href = `checkout.html`;
    }

    // Handled by the unified listener at the top of script.js

    // Add glowing effect and change color on the cart sidebar icon if on checkout.html
    if (currentPage === 'checkout.html' && cartSidebarIcon) {
        cartSidebarIcon.classList.add('glowing');
        cartSidebarIcon.style.color = 'white';
    }

    loadCart();
    renderCartItems();
});





document.addEventListener('DOMContentLoaded', function() {
    const sortSelect = document.getElementById('sort');
    const filterSelect = document.getElementById('filter');
    const productsContainer = document.querySelector('.products');
    let initialOrder = Array.from(productsContainer.children); // Save the initial order
    window.updateInitialOrder = () => { initialOrder = Array.from(productsContainer.children); };

    const sortProducts = (sortBy) => {
        const sortedProducts = Array.from(productsContainer.children)
            .sort((a, b) => {
                let comparison = 0;
                const nameA = a.dataset.name.toUpperCase();
                const nameB = b.dataset.name.toUpperCase();
                const priceA = parseFloat(a.dataset.price.replace(',', ''));
                const priceB = parseFloat(b.dataset.price.replace(',', ''));

                if (sortBy === 'name-asc') {
                    comparison = nameA.localeCompare(nameB);
                } else if (sortBy === 'name-desc') {
                    comparison = nameB.localeCompare(nameA);
                } else if (sortBy === 'price-high') {
                    comparison = priceB - priceA;
                } else if (sortBy === 'price-low') {
                    comparison = priceA - priceB;
                } else if (sortBy === 'featured') {
                    const orderA = initialOrder.indexOf(a);
                    const orderB = initialOrder.indexOf(b);
                    comparison = orderA - orderB;
                }

                return comparison;
            });

        while (productsContainer.firstChild) {
            productsContainer.removeChild(productsContainer.firstChild);
        }

        sortedProducts.forEach((product) => {
            productsContainer.appendChild(product);
        });
        
        // Re-apply pagination after sort
        if (typeof showPage === 'function' && $('.pagination a').length > 0) {
            $('.pagination a').removeClass('active');
            $('.pagination a.page-number').first().trigger('click');
        } else if (window.initProductUI) {
            window.initProductUI();
        }
    };

    const filterProducts = (filterBy) => {
        const filteredProducts = Array.from(productsContainer.children)
            .filter((product) => {
                if (filterBy === 'availability') {
                    return true; // Replace with your actual filter condition
                } else if (filterBy === 'price') {
                    const price = parseFloat(product.dataset.price.replace(',', ''));
                    return price >= 100; // Example filter condition, adjust as needed
                }
            });

        while (productsContainer.firstChild) {
            productsContainer.removeChild(productsContainer.firstChild);
        }

        filteredProducts.forEach((product) => {
            productsContainer.appendChild(product);
        });
        
        // Re-apply pagination after filter
        if (typeof showPage === 'function' && $('.pagination a').length > 0) {
            $('.pagination a').removeClass('active');
            $('.pagination a.page-number').first().trigger('click');
        } else if (window.initProductUI) {
            window.initProductUI();
        }
    };

    sortSelect.addEventListener('change', function() {
        const sortBy = this.value;
        sortProducts(sortBy);
    });

    filterSelect.addEventListener('change', function() {
        const filterBy = this.value;
        filterProducts(filterBy);
    });

    // Initial sorting on page load
    sortProducts(sortSelect.value);

    // Category Filtering Logic
    const categoryBtns = document.querySelectorAll('.category-filter-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Optional: e.preventDefault() if it's an <a> tag, but we let it jump to #new-container natively
            const selectedCategory = this.getAttribute('data-filter-category');
            
            // Filter children
            const allProducts = Array.from(productsContainer.children);
            allProducts.forEach(product => {
                const pCat = product.getAttribute('data-category');
                if (selectedCategory === 'All' || pCat === selectedCategory) {
                    product.style.display = 'block'; // Or let pagination handle it by adding/removing a class
                    product.classList.remove('hidden-by-category');
                } else {
                    product.classList.add('hidden-by-category');
                }
            });
            
            // To make pagination work flawlessly, we must update initialOrder or the elements pagination sees
            // It's best if pagination slices only visible elements!
            // Wait, showPage() does: $('.product-card').hide(); $('.product-card').slice(startIndex, endIndex).show();
            // If we add 'category-filtered' class to valid elements, we should patch showPage to only slice 'category-filtered' elements!
            
            // Let's trigger a custom event or just modify the class
            document.querySelectorAll('.product-card').forEach(p => {
                if (selectedCategory === 'All' || p.getAttribute('data-category') === selectedCategory) {
                    p.classList.add('active-category');
                } else {
                    p.classList.remove('active-category');
                }
            });
            
            // We need to re-run pagination on .active-category elements!
            if (typeof window.applyCategoryPagination === 'function') {
                window.applyCategoryPagination();
            }
        });
    });

});

// ---- Sidebar Products Dropdown ---- //
document.addEventListener('DOMContentLoaded', function() {
    const dropdown = document.querySelector('.sidebar-dropdown');
    if (!dropdown) return;

    const toggle = dropdown.querySelector('.sidebar-dropdown-toggle');

    // Auto-open dropdown if current page is a sub-page
    const activeSub = dropdown.querySelector('.active-sub');
    if (activeSub) dropdown.classList.add('open', 'active');

    toggle.addEventListener('click', function() {
        dropdown.classList.toggle('open');
    });
});

/* Global User Authentication Logic */
document.addEventListener("DOMContentLoaded", function() {
    const userAuthIcon = document.getElementById('userAuthIcon');
    const body = document.querySelector('body');
    
    // Create dropdown if it doesn't exist
    let userDropdown = document.querySelector('.user-dropdown');
    if (!userDropdown) {
        userDropdown = document.createElement('div');
        userDropdown.className = 'user-dropdown';
        document.body.appendChild(userDropdown);
    }

    function updateAuthUI() {
        const userData = localStorage.getItem('user');
        if (userData) {
            const user = JSON.parse(userData);
            if (userAuthIcon) userAuthIcon.style.color = 'var(--co-primary)';
            userDropdown.innerHTML = `
                <div class="dropdown-header">
                    <h4>${user.firstname} ${user.lastname}</h4>
                    <p>${user.email}</p>
                </div>
                <div class="dropdown-item" onclick="window.location.href='index.html'">
                    <i class="fas fa-home"></i> Home
                </div>
                <div class="dropdown-item" onclick="window.location.href='view_all_products.html'">
                    <i class="fas fa-shopping-bag"></i> Shop Now
                </div>
                <div class="dropdown-item logout" id="logoutBtn">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </div>
            `;
            const logoutBtn = document.getElementById('logoutBtn');
            if(logoutBtn) {
                logoutBtn.addEventListener('click', function() {
                    localStorage.removeItem('user');
                    window.location.href = 'auth.html';
                });
            }
        } else {
            if (userAuthIcon) userAuthIcon.style.color = '';
            userDropdown.innerHTML = '';
        }
    }

    if (userAuthIcon) {
        userAuthIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            const user = localStorage.getItem('user');
            if (!user) {
                window.location.href = 'auth.html';
            } else {
                userDropdown.classList.toggle('active');
            }
        });
    }

    document.addEventListener('click', function(event) {
        if (userDropdown && !userDropdown.contains(event.target) && (userAuthIcon && !userAuthIcon.contains(event.target))) {
            userDropdown.classList.remove('active');
        }
    });

    // Toast Notification logic
    window.showToast = function(message, type = 'guest') {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        const iconClass = type === 'success' ? 'fa-check-circle' : 'fa-info-circle';
        toast.innerHTML = `<i class="fas ${iconClass}"></i> <span>${message}</span>`;
        container.appendChild(toast);

        // Show toast after a small delay
        setTimeout(() => toast.classList.add('show'), 100);

        // Remove toast after duration
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 4000);
    }

    updateAuthUI();
});










// Intersection Observer for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                scrollObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply observer to modern elements
    document.querySelectorAll('.about-hero-content, .about-card, .contact-info-card').forEach(el => {
        scrollObserver.observe(el);
    });
});

/* --- Back to Top Logic --- */
document.addEventListener('DOMContentLoaded', function() {
    // Create button
    const backToTopBtn = document.createElement('button');
    backToTopBtn.id = 'backToTop';
    backToTopBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
    document.body.appendChild(backToTopBtn);

    // Show/Hide on scroll
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    // Scroll to top on click
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
});

/* --- Highlight Active Sidebar & Category Links --- */
function highlightActiveLinks() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    
    // 1. Sidebar Links
    document.querySelectorAll('.sidebar a').forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
            link.classList.add('active');
            // If it's a sub-link, also highlight the parent dropdown if needed
            if (link.classList.contains('sidebar-sub-link')) {
                link.classList.add('active-sub');
                const dropdown = link.closest('.sidebar-dropdown');
                if (dropdown) dropdown.classList.add('open');
            }
        } else {
            link.classList.remove('active');
            link.classList.remove('active-sub');
        }
    });

    // 2. Page Category Items (in .category-container)
    document.querySelectorAll('.category-item').forEach(item => {
        const link = item.querySelector('a');
        if (link) {
            const linkPath = link.getAttribute('href');
            if (linkPath === currentPath) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', highlightActiveLinks);
