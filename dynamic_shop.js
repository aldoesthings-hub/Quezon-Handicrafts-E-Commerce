
// === DYNAMIC SHOP ENGINE === //
window.initProductUI = function() {
    const productCards = document.querySelectorAll('.new-container .product-card');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            } else {
                entry.target.classList.remove('visible');
            }
        });
    }, { threshold: 0.1 });

    productCards.forEach(card => {
        observer.observe(card);
        card.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    });

    // Pagination
    if (typeof $ !== 'undefined') {
        $('.pagination a').off('click').click(function(e) {
            e.preventDefault();
            var pageNum = $(this).text();
            var activePage = parseInt($('.pagination .active').text());
            
            if ($(this).hasClass('prev')) {
                pageNum = activePage - 1;
            } else if ($(this).hasClass('next')) {
                pageNum = activePage + 1;
            }
            showPage(pageNum);
        });

        function showPage(pageNum) {
            const allProducts = $('.product-card');
            const visibleProducts = allProducts.filter(function() {
                return $(this).css('display') !== 'none' || $(this).hasClass('active-category'); 
            });
            
            const itemsPerPage = 48;
            const numPages = Math.ceil(visibleProducts.length / itemsPerPage);
            
            // Normalize pageNum
            pageNum = Math.max(1, Math.min(pageNum, numPages || 1));
            
            var startIndex = (pageNum - 1) * itemsPerPage;
            var endIndex = startIndex + itemsPerPage;
            
            // Hide everything first
            allProducts.hide();
            
            // Show only the slice of visible ones
            visibleProducts.slice(startIndex, endIndex).show();
            
            // Update pagination UI
            const pagination = $('.pagination');
            if (numPages <= 1) {
                pagination.hide();
            } else {
                pagination.show();
                pagination.find('.prev').toggleClass('hidden', pageNum === 1);
                pagination.find('.next').toggleClass('hidden', pageNum === numPages);
                
                // Regenerate page numbers if necessary, or just update active
                const pageNumbers = pagination.find('.page-number');
                pageNumbers.each(function(idx) {
                    const p = idx + 1;
                    $(this).toggle(p <= numPages).toggleClass('active', p === pageNum);
                });
            }
        }
        showPage(1);
        window.applyPagination = showPage; // Expose for external refreshes
    }
};

document.addEventListener('DOMContentLoaded', function() {
    // Only run if we actually have a product container on this page
    const container = document.getElementById('product-container');
    if (!container) return;
    
    // Determine the category based on the URL or query parameters
    const urlParams = new URLSearchParams(window.location.search);
    let pageCategory = urlParams.get('category');
    
    if (!pageCategory) {
        const currentPage = window.location.pathname.split("/").pop();
        if (currentPage === 'baskets.html') pageCategory = 'Baskets and Bags';
        else if (currentPage === 'furnitures.html') pageCategory = 'Furnitures';
        else if (currentPage === 'fans.html') pageCategory = 'Handmade Fan';
        else if (currentPage === 'hats.html') pageCategory = 'Hats (Sumbrero)';
    }

    const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxc5EWyRRouVl3pIxtWGx-Q4ZkOuAsXaIINJdwBLAtbFi3YkV4kGoLfHWG1mjCn4eYQkA/exec';
    const fallbackImageMap = {};
    const categoryMap = {
    "Native Rattan Basket": "Baskets and Bags",
    "Handmade Woven Basket": "Baskets and Bags",
    "Handmade Storage Tray": "Baskets and Bags",
    "Native Steam Container": "Baskets and Bags",
    "Crafted Bamboo Basket": "Baskets and Bags",
    "Hand Woven Bamboo Storage Basket": "Baskets and Bags",
    "Hand Woven Winnowing Tray": "Baskets and Bags",
    "Variety of Handmade Baskets": "Baskets and Bags",
    "Bayong Bag": "Baskets and Bags",
    "Small Bayong Basket": "Baskets and Bags",
    "Nena Bayong Bag": "Baskets and Bags",
    "Native Straw Bag": "Baskets and Bags",
    "Native Banig Tote Bag": "Baskets and Bags",
    "Handwoven Banig Tote Bag": "Baskets and Bags",
    "Blue Bayong Bag": "Baskets and Bags",
    "Bori Tote Bag": "Baskets and Bags",
    "Native Palm Basket": "Baskets and Bags",
    "Bamboo Winnowing Tray": "Baskets and Bags",
    "Packaging Basket": "Baskets and Bags",
    "Rattan Basket Shelves": "Baskets and Bags",
    "Rattan Plant Pot": "Baskets and Bags",
    "Native Bamboo Table": "Furnitures",
    "Buri Mat (Banig)": "Furnitures",
    "Bamboo Chair": "Furnitures",
    "Bamboo Rocking Chair": "Furnitures",
    "Chair & Table Set": "Furnitures",
    "Handmade Lamp": "Furnitures",
    "3 Sets Handmade Lamps": "Furnitures",
    "Abaca Box Type Lamp": "Furnitures",
    "Circle Type Lamp": "Furnitures",
    "Walis Tambo (Sweeper)": "Furnitures",
    "Rattan Plant Stand": "Furnitures",
    "Rattan Planter Stand": "Furnitures",
    "Small Rattan Plant Stand": "Furnitures",
    "Bamboo Dining Chair": "Furnitures",
    "Native Abanico Fan": "Handmade Fan",
    "Native Abanico Fan (Buy 1 take 1)": "Handmade Fan",
    "Painted Pamaypay": "Handmade Fan",
    "Embroided Hand Fan": "Handmade Fan",
    "Bamboo Fan": "Handmade Fan",
    "Painted Abanico Fan": "Handmade Fan",
    "4 Sets Abanico Fans": "Handmade Fan",
    "Woven Pandan Hat": "Hats (Sumbrero)",
    "Native Farmer Hat": "Hats (Sumbrero)",
    "Salakot Native Hat": "Hats (Sumbrero)"
};
    
    fetch(GOOGLE_SHEET_URL)
        .then(response => response.json())
        .then(data => {
            container.innerHTML = '';
            
            data.forEach(item => {
                const name = item['Product Name'];
                const sheetCategory = item['Category'] || item['category'] || item['CATEGORY'];
                // Determine the determined category
                const determinedCategory = sheetCategory || categoryMap[name];
                
                // We load all products into the DOM to allow dynamic filtering in view_all_products.html
                // However, if we are on a legacy static page (like hats.html), we might still want initial strictness
                // but for view_all_products.html we want all in memory.
                
                let isFilteredPage = ['baskets.html', 'furnitures.html', 'fans.html', 'hats.html'].includes(window.location.pathname.split("/").pop());
                if (isFilteredPage && pageCategory && determinedCategory !== pageCategory) {
                    return; // skip for legacy pages
                }
                
                let priceRaw = item['Price'];
                if (typeof priceRaw === 'string') priceRaw = priceRaw.replace(/[^0-9.-]+/g, "");
                const price = parseFloat(priceRaw || 0).toFixed(2);
                const image = item['Image'] || item['image'] || item['IMAGE'];
                const description = item['Description'] || item['description'] || '';
                const imgSrc = image || (fallbackImageMap[name] || 'img/rattan baskets.jpg');
                
                const card = document.createElement('div');
                card.className = 'product-card';
                card.setAttribute('data-name', name);
                card.setAttribute('data-price', price);
                card.setAttribute('data-image', imgSrc);
                card.setAttribute('data-description', description);
                card.setAttribute('data-category', determinedCategory || '');
                card.innerHTML = `
                    <div class="image-container">
                        <img src="${imgSrc}" alt="${name}">
                    </div>
                    <h3>${name}</h3>
                    <div class="price">₱${price}</div>
                    <button class="quick-view-btn">Quick View</button>
                    <button class="add-to-cart-btn">Add to Cart</button>
                `;
                container.appendChild(card);
            });
            
            // Re-initialize standard logic
            if (window.updateInitialOrder) window.updateInitialOrder();
            if (window.initCartButtons) window.initCartButtons();
            window.initProductUI();
            
            // Wire the in-page category filter buttons
            const categoryFilterBtns = document.querySelectorAll('.category-filter-btn');
            const sectionTitle = document.getElementById('section-title');
            
            if (categoryFilterBtns.length > 0) {
                categoryFilterBtns.forEach(btn => {
                    btn.addEventListener('click', function(e) {
                        e.preventDefault();
                        const filterCat = this.getAttribute('data-filter-category');
                        const allCards = document.querySelectorAll('.product-card');
                        
                        // Update active button styling and pill highlighting
                        document.querySelectorAll('.category-item').forEach(item => {
                            const itemCat = item.getAttribute('data-filter-category');
                            item.classList.toggle('active-pill', itemCat === filterCat);
                        });
                        
                        // Update section title
                        if (sectionTitle) {
                            sectionTitle.textContent = filterCat === 'All' ? 'All Products' : filterCat;
                        }
                        
                        allCards.forEach(card => {
                            if (filterCat === 'All' || card.getAttribute('data-category') === filterCat) {
                                card.style.display = '';
                                card.classList.add('active-category');
                            } else {
                                card.style.display = 'none';
                                card.classList.remove('active-category');
                            }
                        });
                        
                        // Re-run pagination on visible cards
                        if (window.applyPagination) {
                            window.applyPagination(1);
                        } else {
                            window.initProductUI();
                        }
                        
                        // Scroll to the product section
                        const section = document.getElementById('new-container');
                        if(section) {
                            const offset = 80; // Offset for fixed top bar
                            const bodyRect = document.body.getBoundingClientRect().top;
                            const elementRect = section.getBoundingClientRect().top;
                            const elementPosition = elementRect - bodyRect;
                            const offsetPosition = elementPosition - offset;

                            window.scrollTo({
                                top: offsetPosition,
                                behavior: 'smooth'
                            });
                        }
                    });
                });
            }
            
            // Apply initial filter if category is in URL
            if (pageCategory) {
                const targetBtn = Array.from(categoryFilterBtns).find(btn => btn.getAttribute('data-filter-category') === pageCategory);
                if (targetBtn) {
                    targetBtn.click();
                }
            }

            // Check sorting immediately
            setTimeout(() => {
                const sortSelect = document.getElementById('sort');
                if (sortSelect) sortSelect.dispatchEvent(new Event('change'));
            }, 50);
            
            // Re-bind intersection observer tracking explicitly if search/sort moves dom elements
        })
        .catch(error => {
            console.error('Error fetching from Google Sheets:', error);
            container.innerHTML = '<p style="text-align:center;">Error loading products. Please try again later.</p>';
        });
});
