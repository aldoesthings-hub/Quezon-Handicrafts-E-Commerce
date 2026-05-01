import os, re, json

# 1. Load the category map
with open('product_categories.json', 'r', encoding='utf-8') as f:
    category_map = f.read()

# 2. Extract fallback logic from products.html
with open('products.html', 'r', encoding='utf-8') as f:
    products_html = f.read()

fallback_map_match = re.search(r'const fallbackImageMap = (\{.*?\});', products_html, re.DOTALL)
fallback_map_str = fallback_map_match.group(1) if fallback_map_match else "{}"

# 3. Create dynamic_shop.js
dynamic_shop_js = f"""
// === DYNAMIC SHOP ENGINE === //
window.initProductUI = function() {{
    const productCards = document.querySelectorAll('.new-container .product-card');

    const observer = new IntersectionObserver(entries => {{
        entries.forEach(entry => {{
            if (entry.isIntersecting) {{
                entry.target.classList.add('visible');
            }} else {{
                entry.target.classList.remove('visible');
            }}
        }});
    }}, {{ threshold: 0.1 }});

    productCards.forEach(card => {{
        observer.observe(card);
        card.addEventListener('click', function() {{
            this.classList.toggle('active');
        }});
    }});

    // Pagination
    if (typeof $ !== 'undefined') {{
        $('.pagination a').off('click').click(function(e) {{
            e.preventDefault();
            var pageNum = $(this).text();
            if ($(this).hasClass('prev')) {{
                pageNum = parseInt($('.pagination .active').text()) - 1;
            }} else if ($(this).hasClass('next')) {{
                pageNum = parseInt($('.pagination .active').text()) + 1;
            }}
            showPage(pageNum);
        }});

        function showPage(pageNum) {{
            var numPages = Math.ceil($('.product-card').length / 16);
            var startIndex = (pageNum - 1) * 16;
            var endIndex = startIndex + 16;
            
            if (pageNum == 1) $('.pagination .prev').addClass('hidden');
            else $('.pagination .prev').removeClass('hidden');
            
            if (pageNum >= numPages) $('.pagination .next').addClass('hidden');
            else $('.pagination .next').removeClass('hidden');

            $('.product-card').hide();
            $('.product-card').slice(startIndex, endIndex).show();
            
            $('.pagination a').removeClass('active');
            $('.pagination a.page-number').eq(pageNum - 1).addClass('active');
        }}
        showPage(1);
    }}
}};

document.addEventListener('DOMContentLoaded', function() {{
    // Only run if we actually have a product container on this page
    const container = document.getElementById('product-container');
    if (!container) return;
    
    // Determine the category based on the URL
    const currentPage = window.location.pathname.split("/").pop();
    let pageCategory = null;
    if (currentPage === 'baskets.html') pageCategory = 'Baskets and Bags';
    else if (currentPage === 'furnitures.html') pageCategory = 'Furnitures';
    else if (currentPage === 'fans.html') pageCategory = 'Handmade Fan';
    else if (currentPage === 'hats.html') pageCategory = 'Hats (Sumbrero)';

    const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbwnFIN4xvyPQ_x4ql2SkoDH-etnsGlQ8gwalvIfOC11qLsGlgG0ujnKHh3duVh9xghhMQ/exec';
    const fallbackImageMap = {fallback_map_str};
    const categoryMap = {category_map};
    
    fetch(GOOGLE_SHEET_URL)
        .then(response => response.json())
        .then(data => {{
            container.innerHTML = '';
            
            data.forEach(item => {{
                const name = item['Product Name'];
                
                // If we are on a category page, strictly filter
                if (pageCategory && categoryMap[name] !== pageCategory) {{
                    return; // skip this product
                }}
                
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
                card.innerHTML = `
                    <div class="image-container">
                        <img src="${{imgSrc}}" alt="${{name}}">
                    </div>
                    <h3>${{name}}</h3>
                    <div class="price">₱${{price}}</div>
                    <button class="quick-view-btn">Quick View</button>
                    <button class="add-to-cart-btn">Add to Cart</button>
                `;
                container.appendChild(card);
            }});
            
            // Re-initialize standard logic
            if (window.updateInitialOrder) window.updateInitialOrder();
            if (window.initCartButtons) window.initCartButtons();
            window.initProductUI();
            
            // Check sorting immediately
            setTimeout(() => {{
                const sortSelect = document.getElementById('sort');
                if (sortSelect) sortSelect.dispatchEvent(new Event('change'));
            }}, 50);
            
            // Re-bind intersection observer tracking explicitly if search/sort moves dom elements
        }})
        .catch(error => {{
            console.error('Error fetching from Google Sheets:', error);
            container.innerHTML = '<p style="text-align:center;">Error loading products. Please try again later.</p>';
        }});
}});
"""

with open('dynamic_shop.js', 'w', encoding='utf-8') as f:
    f.write(dynamic_shop_js)

# 4. Refactor all 5 HTML files to use dynamic_shop.js
files_to_modify = ['products.html', 'baskets.html', 'furnitures.html', 'fans.html', 'hats.html']

products_container_regex = re.compile(r'<div class="products".*?(?:<!-- Add more products as needed -->\s*</div>|</div>\s*<div class="pagination">)', re.DOTALL)
old_inline_script_1 = re.compile(r'<script>\s*window\.initProductUI.*?</script>', re.DOTALL)
old_inline_script_2 = re.compile(r'<script>\s*document\.addEventListener\("DOMContentLoaded", function\(\) {\s*const productCards = document\.querySelectorAll\(\'\.new-container \.product-card\'\);.*?</script>', re.DOTALL)
jquery_script = re.compile(r'<script src="https://code\.jquery\.com/jquery-3\.6\.0\.min\.js"></script>\s*<script>\s*\$\(document\)\.ready\(function\(\) {.*?</script>', re.DOTALL)
google_fetch_script = re.compile(r'// GOOGLE SHEETS FETCH LOGIC.*?</script>', re.DOTALL)
old_filter_script = re.compile(r'<script>\s*document\.addEventListener\(\'DOMContentLoaded\', function\(\) {\s*// Assume you have product cards on the products\.html page.*?}</script>', re.DOTALL)

for file in files_to_modify:
    if os.path.exists(file):
        with open(file, 'r', encoding='utf-8') as f:
            html = f.read()

        html = re.sub(products_container_regex, r'''<div class="products" id="product-container">
                <div id="loading-indicator" style="text-align: center; width: 100%; padding: 40px;">
                    <i class="fas fa-spinner fa-spin" style="font-size: 3rem; color: #6d4c41;"></i>
                    <p style="margin-top: 15px; font-family: 'Noto Sans Tagalog', sans-serif;">Loading products from Google Sheets...</p>
                </div>
            </div>
            
            <div class="pagination">''', html)
            
        html = re.sub(old_inline_script_1, '', html)
        html = re.sub(old_inline_script_2, '', html)
        # remove old pagination scripts if they exist standalone
        html = re.sub(jquery_script, '<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>', html)
        html = re.sub(google_fetch_script, '</script>', html)
        html = re.sub(old_filter_script, '', html)
        
        # inject dynamic_shop.js at the bottom before script.js if it doesn't exist
        if 'dynamic_shop.js' not in html:
            html = html.replace('<script src="script.js"></script>', '<script src="dynamic_shop.js"></script>\n    <script src="script.js"></script>')

        with open(file, 'w', encoding='utf-8') as f:
            f.write(html)
            
print("Refactoring complete.")
