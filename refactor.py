import re

with open('products.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace products content
new_products = """<div class="products" id="product-container">
                <div id="loading-indicator" style="text-align: center; width: 100%; padding: 40px;">
                    <i class="fas fa-spinner fa-spin" style="font-size: 3rem; color: #6d4c41;"></i>
                    <p style="margin-top: 15px; font-family: 'Noto Sans Tagalog', sans-serif;">Loading products from Google Sheets...</p>
                </div>
            </div>"""

html = re.sub(r'<div class="products">.*?<!-- Add more products as needed -->\s*</div>', new_products, html, flags=re.DOTALL)

# Now replace the inline scripts with wrapped ones
script_pattern = re.compile(r'<script>\s*document\.addEventListener\("DOMContentLoaded", function\(\) {\s*const productCards = document\.querySelectorAll\(\'\.new-container \.product-card\'\);.*?</script>\s*<script src="https://code\.jquery\.com/jquery-3\.6\.0\.min\.js"></script>\s*<script>\s*\$\(document\)\.ready\(function\(\) {.*?}\);\s*}\);\s*</script>', re.DOTALL)

new_script = """<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <script>
        window.initProductUI = function() {
            const productCards = document.querySelectorAll('.new-container .product-card');

            // Intersection Observer for visibility
            const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    } else {
                        entry.target.classList.remove('visible');
                    }
                });
            }, {
                threshold: 0.1
            });

            productCards.forEach(card => {
                observer.observe(card);

                // Click event listener for growing the product card
                card.addEventListener('click', function() {
                    this.classList.toggle('active');
                });
            });

            // Re-bind pagination since it was just loaded
            $('.pagination a').off('click').click(function(e) {
                e.preventDefault();
                var pageNum = $(this).text();

                if ($(this).hasClass('prev')) {
                    pageNum = parseInt($('.pagination .active').text()) - 1;
                } else if ($(this).hasClass('next')) {
                    pageNum = parseInt($('.pagination .active').text()) + 1;
                }

                showPage(pageNum);
            });

            function showPage(pageNum) {
                var numPages = Math.ceil($('.product-card').length / 16);
                var startIndex = (pageNum - 1) * 16;
                var endIndex = startIndex + 16;
                
                if (pageNum == 1) {
                    $('.pagination .prev').addClass('hidden');
                } else {
                    $('.pagination .prev').removeClass('hidden');
                }
                
                if (pageNum >= numPages) {
                    $('.pagination .next').addClass('hidden');
                } else {
                    $('.pagination .next').removeClass('hidden');
                }

                $('.product-card').hide();
                $('.product-card').slice(startIndex, endIndex).show();
                
                $('.pagination a').removeClass('active');
                $('.pagination a.page-number').eq(pageNum - 1).addClass('active');
            }
            
            showPage(1);
        };

        // GOOGLE SHEETS FETCH LOGIC
        document.addEventListener('DOMContentLoaded', function() {
            const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbwnFIN4xvyPQ_x4ql2SkoDH-etnsGlQ8gwalvIfOC11qLsGlgG0ujnKHh3duVh9xghhMQ/exec';
            
            fetch(GOOGLE_SHEET_URL)
                .then(response => response.json())
                .then(data => {
                    const container = document.getElementById('product-container');
                    container.innerHTML = ''; // clear loading indicator
                    
                    data.forEach(item => {
                        const name = item['Product Name'];
                        let priceRaw = item['Price'];
                        if (typeof priceRaw === 'string') {
                            priceRaw = priceRaw.replace(/[^0-9.-]+/g, "");
                        }
                        const price = parseFloat(priceRaw || 0).toFixed(2);
                        const image = item['Image'] || item['image'] || item['IMAGE'];
                        const description = item['Description'] || item['description'] || '';
                        
                        const imgSrc = image || 'img/rattan baskets.jpg';
                        
                        const card = document.createElement('div');
                        card.className = 'product-card';
                        card.setAttribute('data-name', name);
                        card.setAttribute('data-price', price);
                        card.setAttribute('data-image', imgSrc);
                        card.setAttribute('data-description', description);
                        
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
                    
                    // Re-initialize cart functions and hover/pagination UI
                    if (window.initCartButtons) window.initCartButtons();
                    window.initProductUI();
                    
                    // Trigger global sorting function if necessary (trigger basic UI updates)
                    setTimeout(() => {
                        const sortSelect = document.getElementById('sort');
                        if (sortSelect) sortSelect.dispatchEvent(new Event('change'));
                        
                        // Check if search needs refiltering
                        const searchBar = document.querySelector('.search-bar');
                        if (searchBar && searchBar.value) {
                            searchBar.dispatchEvent(new Event('input'));
                        }
                    }, 50);
                })
                .catch(error => {
                    console.error('Error fetching from Google Sheets:', error);
                    const container = document.getElementById('product-container');
                    if(container) container.innerHTML = '<p style="text-align:center;">Error loading products. Please try again later.</p>';
                });
        });
    </script>"""

html = re.sub(script_pattern, new_script, html)

with open('products.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("HTML modified successfully.")
