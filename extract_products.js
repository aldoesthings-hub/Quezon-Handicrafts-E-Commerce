const fs = require('fs');
const html = fs.readFileSync('products.html', 'utf8');
const regex = /<div class="product-card" data-name="([^"]+)" data-price="([^"]+)" data-image="([^"]+)" data-description="([^"]+)"/g;
let match;
let csv = 'Product Name,Price,Image,Description\n';
while ((match = regex.exec(html)) !== null) {
  csv += `"${match[1]}","${match[2]}","${match[3]}","${match[4]}"\n`;
}
fs.writeFileSync('products.csv', csv);
console.log('Done!');
