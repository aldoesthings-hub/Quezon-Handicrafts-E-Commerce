import os, re, json

files = {
    'baskets.html': 'Baskets and Bags',
    'furnitures.html': 'Furnitures',
    'fans.html': 'Handmade Fan',
    'hats.html': 'Hats (Sumbrero)'
}

product_to_category = {}

for filename, cat in files.items():
    if os.path.exists(filename):
        with open(filename, 'r', encoding='utf-8') as f:
            html = f.read()
            names = re.findall(r'<div class="product-card" data-name="([^"]+)"', html)
            for n in names:
                product_to_category[n] = cat

with open('product_categories.json', 'w', encoding='utf-8') as f:
    json.dump(product_to_category, f, indent=4)

print("Categories extracted.")
