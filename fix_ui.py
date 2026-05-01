import csv
import json
import re

# Generate Name to Image mapping
mapping = {}
with open('products.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        mapping[row['Product Name']] = row['Image']

mapping_json = json.dumps(mapping, indent=4)

with open('products.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace the fallback logic in products.html
script_block = re.search(r'data\.forEach\(item => \{.*?(const imgSrc =.*?;).*?card\.className', html, re.DOTALL)

if script_block:
    # We will inject the mapping right before fetch, and use it inside
    new_fetch_start = f"""
            const fallbackImageMap = {mapping_json};
            
            fetch(GOOGLE_SHEET_URL)
"""
    html = html.replace('fetch(GOOGLE_SHEET_URL)', new_fetch_start)
    
    html = html.replace("const imgSrc = image || 'img/rattan baskets.jpg';", 
                        "const imgSrc = image || (fallbackImageMap[name] || 'img/rattan baskets.jpg');")

with open('products.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("products.html updated with fallback map")
