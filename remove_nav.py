import os
import re

files = [
    'auth.html', 'baskets.html', 'checkout.html', 'fans.html', 
    'furnitures.html', 'hats.html', 'products.html', 'product_list.html', 
    'view_all_products.html'
]

# Regex that handles multiline and various internal links or active classes
pattern = re.compile(r'<div class="desktop-nav">.*?</div>', re.DOTALL)

for file in files:
    if os.path.exists(file):
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = pattern.sub('', content)
        
        if new_content != content:
            with open(file, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Processed {file}")
        else:
            print(f"No desktop-nav found in {file}")
    else:
        print(f"File {file} not found")
