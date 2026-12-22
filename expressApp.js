import express from "express";

const app = express();
const PORT = 4000;

// Middleware
app.use(express.json());

// Initial grocery items
let items = [
    {
        id: 1,
        name: "Basmati Rice",
        category: "Grains",
        unit: "1 kg",
        price: 120,
        stock: 50
    },
    {
        id: 2,
        name: "Toor Dal",
        category: "Pulses",
        unit: "1 kg",
        price: 160,
        stock: 5
    },
    {
        id: 3,
        name: "Butter",
        category: "Dairy",
        unit: "100 g",
        price: 56,
        stock: 30
    }
];

// Q1: HTML responses

app.get("/", (req, res) => {
    res.status(200).send(`
        <h1>Welcome to Neighbourhood Grocery Store</h1>
        <p>Your daily grocery needs, all in one place.</p>
    `);
});

app.get("/timings", (req, res) => {
    res.status(200).send(`
        <h1>Neighbourhood Grocery Store</h1>
        <h2>Opening Hours</h2>
        <p>Monday to Saturday: 9 AM - 9 PM</p>
        <p>Sunday: 10 AM - 6 PM</p>
    `);
});

// Q2: JSON responses

app.get("/items", (req, res) => {
    res.status(200).json(items);
});

// IMPORTANT: Keep this before /items/:id
app.get("/items/low-stock", (req, res) => {
    const lowStockItems = items.filter(item => item.stock < 10);
    res.status(200).json(lowStockItems);
});

app.get("/items/:id", (req, res) => {
    const id = Number(req.params.id);

    const item = items.find(item => item.id === id);

    if (!item) {
        return res.status(404).json({
            message: "Item not found"
        });
    }

    res.status(200).json(item);
});

// Q3: Add item

app.post("/items", (req, res) => {
    const { id, name, category, unit, price, stock } = req.body;

    if (
        id === undefined ||
        name === undefined ||
        category === undefined ||
        unit === undefined ||
        price === undefined ||
        stock === undefined ||
        name === "" ||
        category === "" ||
        unit === "" ||
        !Number.isInteger(id) ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isFinite(stock) ||
        stock < 0
    ) {
        return res.status(400).json({
            message: "Missing or invalid item fields"
        });
    }

    const existingItem = items.find(item => item.id === id);

    if (existingItem) {
        return res.status(409).json({
            message: "Item ID already exists"
        });
    }

    const newItem = { id, name, category, unit, price, stock };

    items.push(newItem);

    res.status(201).json({
        message: "Item added successfully",
        item: newItem
    });
});

// Update item

app.put("/items/:id", (req, res) => {
    const id = Number(req.params.id);

    const item = items.find(item => item.id === id);

    if (!item) {
        return res.status(404).json({
            message: "Item not found"
        });
    }

    const { id: ignoredId, ...updates } = req.body;

    Object.assign(item, updates);

    res.status(200).json({
        message: "Item updated successfully",
        item
    });
});

// Delete item

app.delete("/items/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = items.findIndex(item => item.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Item not found"
        });
    }

    const deletedItem = items.splice(index, 1)[0];

    res.status(200).json({
        message: "Item deleted successfully",
        item: deletedItem
    });
});

// Q4: Unknown route handler

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            message: "Invalid JSON format"
        });
    }

    res.status(500).json({
        message: "Internal server error"
    });
});

// Start server

app.listen(PORT, () => {
    console.log(`Express Server running at http://localhost:${PORT}`);
});