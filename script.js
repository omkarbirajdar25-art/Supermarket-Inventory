
// Initial supermarket products
const defaultProducts = [
    {id: 101, name: "Rice 5kg", category: "Grocery", price: 350, qty: 45},
    {id: 102, name: "Milk 1L", category: "Dairy", price: 60, qty: 12},
    {id: 103, name: "Bread", category: "Bakery", price: 40, qty: 8},
    {id: 104, name: "Apples 1kg", category: "Fruits", price: 120, qty: 30},
    {id: 105, name: "Soap", category: "Personal Care", price: 35, qty: 55},
    {id: 106, name: "Tomato 1kg", category: "Vegetables", price: 30, qty: 5},
    {id: 107, name: "Orange Juice", category: "Beverages", price: 90, qty: 20}
];

// Load saved products or use sample products
let products = JSON.parse(
    localStorage.getItem("supermartProducts")
) || defaultProducts;

let transactions = JSON.parse(
    localStorage.getItem("supermartTransactions")
) || [];

let editingId = null;

// Save data in browser
function saveData() {
    localStorage.setItem(
        "supermartProducts",
        JSON.stringify(products)
    );

    localStorage.setItem(
        "supermartTransactions",
        JSON.stringify(transactions)
    );
}

// Find stock status
function getStatus(qty) {
    if (qty === 0) return "Out of Stock";
    if (qty <= 10) return "Low Stock";
    return "In Stock";
}

// Update dashboard
function updateDashboard() {
    document.getElementById("totalProducts").innerText =
        products.length;

    document.getElementById("totalStock").innerText =
        products.reduce((sum, p) => sum + p.qty, 0);

    document.getElementById("lowStock").innerText =
        products.filter(p => p.qty > 0 && p.qty <= 10).length;

    let value = products.reduce(
        (sum, p) => sum + (p.price * p.qty), 0
    );

    document.getElementById("inventoryValue").innerText =
        "₹" + value.toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });

    document.getElementById("reportText").innerText =
        "You currently have " + products.length +
        " products and " +
        products.reduce((sum, p) => sum + p.qty, 0) +
        " total stock units. " +
        products.filter(p => p.qty <= 10).length +
        " products need attention (10 or fewer units).";
}

// Display products
function renderProducts() {
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const category = document.getElementById("categoryFilter").value;
    const status = document.getElementById("statusFilter").value;

    const filtered = products.filter(p => {
        return (
            p.name.toLowerCase().includes(search) &&
            (!category || p.category === category) &&
            (!status || getStatus(p.qty) === status)
        );
    });

    const table = document.getElementById("productTable");

    table.innerHTML = "";

    if (filtered.length === 0) {
        table.innerHTML =
            '<tr><td colspan="7">No products found.</td></tr>';
    }

    filtered.forEach(p => {
        const stockStatus = getStatus(p.qty);

        let statusClass =
            stockStatus === "In Stock" ? "available" :
            stockStatus === "Low Stock" ? "low" : "out";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${p.id}</td>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.category)}</td>
            <td>₹${p.price.toFixed(2)}</td>
            <td>${p.qty}</td>
            <td>
                <span class="status ${statusClass}">
                    ${stockStatus}
                </span>
            </td>
            <td>
                <button class="action-btn edit-btn"
                    onclick="editProduct(${p.id})">Edit</button>

                <button class="action-btn delete-btn"
                    onclick="deleteProduct(${p.id})">Delete</button>
            </td>
        `;

        table.appendChild(row);
    });

    document.getElementById("productCount").innerText =
        "Showing " + filtered.length + " of " +
        products.length + " products";

    updateDashboard();
}

// Escape user-entered text before displaying it in HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Open product form
function openProductModal(id = null) {
    editingId = id;

    document.getElementById("productForm").reset();

    document.getElementById("modalTitle").innerText =
        id ? "Edit Product" : "Add New Product";

    if (id !== null) {
        const p = products.find(item => item.id === id);

        if (!p) return;

        document.getElementById("productId").value = p.id;
        document.getElementById("productName").value = p.name;
        document.getElementById("productCategory").value = p.category;
        document.getElementById("productPrice").value = p.price;
        document.getElementById("productQuantity").value = p.qty;
    }

    document.getElementById("productModal").style.display = "flex";
}

// Close product form
function closeProductModal() {
    document.getElementById("productModal").style.display = "none";
    editingId = null;
}

// Add or edit product
document.getElementById("productForm").addEventListener(
    "submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("productName")
            .value.trim();

        const category = document.getElementById("productCategory")
            .value;

        const price = Number(
            document.getElementById("productPrice").value
        );

        const qty = Number(
            document.getElementById("productQuantity").value
        );

        if (
            !name ||
            !category ||
            !Number.isFinite(price) ||
            price <= 0 ||
            !Number.isInteger(qty) ||
            qty < 0
        ) {
            alert("Please enter valid product details.");
            return;
        }

        if (editingId !== null) {
            const product = products.find(p => p.id === editingId);

            if (product) {
                product.name = name;
                product.category = category;
                product.price = price;
                product.qty = qty;
            }

            alert("Product updated successfully!");
        } else {
            const newProduct = {
                id: products.length
                    ? Math.max(...products.map(p => p.id)) + 1
                    : 101,
                name,
                category,
                price,
                qty
            };

            products.push(newProduct);

            alert("Product added successfully!");
        }

        saveData();
        renderProducts();
        closeProductModal();
    }
);

// Edit product
function editProduct(id) {
    openProductModal(id);
}

// Delete product
function deleteProduct(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (confirmed) {
        products = products.filter(p => p.id !== id);

        saveData();
        renderProducts();

        alert("Product deleted successfully!");
    }
}

// Open stock form
function openStockModal(type) {
    if (products.length === 0) {
        alert("Please add a product first.");
        return;
    }

    document.getElementById("stockForm").reset();

    document.getElementById("stockType").value = type;

    document.getElementById("stockModalTitle").innerText =
        type === "IN" ? "Stock IN - Add Stock" : "Stock OUT - Remove Stock";

    const select = document.getElementById("stockProduct");

    select.innerHTML = "";

    products.forEach(p => {
        const option = document.createElement("option");
        option.value = p.id;
        option.textContent = p.name + " (Available: " + p.qty + ")";
        select.appendChild(option);
    });

    document.getElementById("stockModal").style.display = "flex";
}

// Close stock form
function closeStockModal() {
    document.getElementById("stockModal").style.display = "none";
}

// Update stock
document.getElementById("stockForm").addEventListener(
    "submit", function(event) {
        event.preventDefault();

        const type = document.getElementById("stockType").value;

        const id = Number(
            document.getElementById("stockProduct").value
        );

        const quantity = Number(
            document.getElementById("stockQuantity").value
        );

        const product = products.find(p => p.id === id);

        if (!product || !Number.isInteger(quantity) || quantity <= 0) {
            alert("Please enter a valid product and quantity.");
            return;
        }

        if (type === "OUT" && quantity > product.qty) {
            alert("Not enough stock available!");
            return;
        }

        if (type === "IN") {
            product.qty += quantity;
        } else {
            product.qty -= quantity;
        }

        transactions.unshift({
            product: product.name,
            type: type,
            quantity: quantity,
            date: new Date().toLocaleString("en-IN")
        });

        saveData();
        renderProducts();
        renderTransactions();
        closeStockModal();

        alert("Stock updated successfully!");
    }
);

// Display stock transactions
function renderTransactions() {
    const table = document.getElementById("transactionTable");

    table.innerHTML = "";

    if (transactions.length === 0) {
        table.innerHTML =
            '<tr><td colspan="4">No transactions recorded yet.</td></tr>';
        return;
    }

    transactions.slice(0, 20).forEach(t => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(t.product)}</td>
            <td>
                <span class="status ${
                    t.type === "IN" ? "available" : "low"
                }">${t.type}</span>
            </td>
            <td>${t.quantity}</td>
            <td>${escapeHTML(t.date)}</td>
        `;

        table.appendChild(row);
    });
}

// Search and filters
document.getElementById("searchInput")
    .addEventListener("input", renderProducts);

document.getElementById("categoryFilter")
    .addEventListener("change", renderProducts);

document.getElementById("statusFilter")
    .addEventListener("change", renderProducts);

// Initial page load
renderProducts();
renderTransactions();