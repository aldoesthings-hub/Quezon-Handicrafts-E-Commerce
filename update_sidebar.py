import os, re

files = [
    'index.html', 'products.html', 'baskets.html', 'furnitures.html',
    'fans.html', 'hats.html', 'about.html', 'contact.html',
    'checkout.html', 'view_all_products.html', 'product_list.html'
]

# Mapping: for each page, what is the "active" top-level item
active_map = {
    'index.html': 'Home',
    'about.html': 'About Us',
    'contact.html': 'Contact',
    # All product-related pages keep Products active
    'products.html': 'Products',
    'baskets.html': 'Products',
    'furnitures.html': 'Products',
    'fans.html': 'Products',
    'hats.html': 'Products',
    'view_all_products.html': 'Products',
    'product_list.html': 'Products',
    'checkout.html': '',
}

def make_sidebar(current_file):
    page = os.path.basename(current_file)
    active = active_map.get(page, '')

    home_cls = ' active' if active == 'Home' else ''
    products_cls = ' active' if active == 'Products' else ''
    contact_cls = ' active' if active == 'Contact' else ''
    about_cls = ' active' if active == 'About Us' else ''

    # Sub-items: mark active sub-link
    sub_items = {
        'view_all_products.html': 'All Products',
        'baskets.html': 'Baskets and Bags',
        'furnitures.html': 'Furnitures',
        'fans.html': 'Handmade Fan',
        'hats.html': 'Hats (Sumbrero)',
    }
    active_sub = sub_items.get(page, '')

    def sub_link(href, label):
        cls = ' class="sidebar-sub-link active-sub"' if label == active_sub else ' class="sidebar-sub-link"'
        return f'<a href="{href}"{cls}>{label}</a>'

    return f"""    <div class="sidebar">
        <a href="index.html" class="sidebar-link{home_cls}">Home</a>
        <div class="sidebar-dropdown{products_cls}">
            <div class="sidebar-dropdown-toggle">
                Products <span class="dropdown-arrow">&#9660;</span>
            </div>
            <div class="sidebar-dropdown-menu">
                {sub_link('view_all_products.html', 'All Products')}
                {sub_link('baskets.html', 'Baskets and Bags')}
                {sub_link('furnitures.html', 'Furnitures')}
                {sub_link('fans.html', 'Handmade Fan')}
                {sub_link('hats.html', 'Hats (Sumbrero)')}
            </div>
        </div>
        <a href="contact.html" class="sidebar-link{contact_cls}">Contact</a>
        <a href="about.html" class="sidebar-link{about_cls}">About Us</a>
    </div>"""

sidebar_pattern = re.compile(r'<div class="sidebar">.*?</div>(?=\s*\n\s*<div class="cart-sidebar")', re.DOTALL)
toggle_script_pattern = re.compile(
    r'<script>\s*(?://[^\n]*)?\s*(?:document\.addEventListener\(["\']DOMContentLoaded["\'],\s*function\s*\(\)\s*\{)?\s*'
    r'(?:const\s+)?sidebarToggle\s*=\s*document\.querySelector\([\'"]\.'
    r'sidebar-toggle[\'"]\).*?</script>', re.DOTALL
)

for filename in files:
    if not os.path.exists(filename):
        continue
    with open(filename, 'r', encoding='utf-8') as f:
        html = f.read()

    if '<div class="sidebar">' not in html:
        continue

    new_sidebar = make_sidebar(filename)
    html = sidebar_pattern.sub(new_sidebar, html)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"Updated: {filename}")

print("All sidebars updated.")
