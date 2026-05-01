import csv
import json

# Read the categories map
with open('product_categories.json', 'r', encoding='utf-8') as f:
    categories = json.load(f)

# Read the original CSV and write a new one
updated_rows = []
with open('products.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        name = row['Product Name']
        # Lookup the category, default to 'Baskets and Bags' if not found 
        row['Category'] = categories.get(name, "Baskets and Bags")
        updated_rows.append({
            'Product Name': row['Product Name'],
            'Price': row['Price'],
            'Image': row['Image'],
            'Category': row['Category'],
            'Description': row['Description']
        })

# Write the updated CSV
with open('products_with_categories.csv', 'w', newline='', encoding='utf-8') as f:
    writer = csv.DictWriter(f, fieldnames=['Product Name', 'Price', 'Image', 'Category', 'Description'])
    writer.writeheader()
    writer.writerows(updated_rows)

print("Created products_with_categories.csv")
