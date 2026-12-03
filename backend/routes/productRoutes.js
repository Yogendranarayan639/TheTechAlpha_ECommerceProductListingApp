const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

const SAMPLE_PRODUCTS = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Over-ear Bluetooth 5.3 headphones with 40-hour battery life and active noise cancellation.',
    price: 129.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    stock: 24,
    rating: 4.8,
  },
  {
    name: 'Minimalist Mechanical Keyboard',
    description: 'Compact 75% hot-swappable mechanical keyboard with tactile switches and RGB backlight.',
    price: 89.5,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
    stock: 15,
    rating: 4.7,
  },
  {
    name: 'Classic Cotton Hoodie',
    description: 'Heavyweight 400gsm organic cotton fleece hoodie with relaxed fit.',
    price: 54.0,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80',
    stock: 40,
    rating: 4.6,
  },
  {
    name: 'Smart Fitness Watch',
    description: 'AMOLED display smartwatch with heart rate, sleep tracking, and 7-day battery.',
    price: 149.0,
    category: 'Wearables',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    stock: 18,
    rating: 4.5,
  },
  {
    name: 'Ergonomic Laptop Stand',
    description: 'Adjustable anodized aluminum stand for laptops up to 17 inches.',
    price: 39.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80',
    stock: 32,
    rating: 4.4,
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    description: 'Handcrafted matte ceramic dripper and server for clean, aromatic coffee.',
    price: 44.0,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80',
    stock: 12,
    rating: 4.9,
  },
];

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };
    if (sort === 'rating') sortObj = { rating: -1 };

    const products = await Product.find(filter).sort(sortObj);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch products' });
  }
});

// POST /api/products/seed - insert sample products if needed
router.post('/seed', async (req, res) => {
  try {
    const count = await Product.countDocuments();
    if (count > 0) {
      return res.json({ message: 'Products already exist', inserted: 0 });
    }
    const created = await Product.insertMany(SAMPLE_PRODUCTS);
    res.status(201).json({ message: 'Sample products added', inserted: created.length });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to seed products' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Invalid product ID' });
  }
});

// POST /api/products
router.post('/', async (req, res) => {
  try {
    const { name, description, price, category, image, stock, rating } = req.body;
    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ message: 'Name, description, price, and category are required' });
    }

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      category,
      image: image || undefined,
      stock: stock !== undefined ? Number(stock) : 10,
      rating: rating !== undefined ? Number(rating) : 4.5,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create product' });
  }
});

// PUT /api/products/:id
router.put('/:id', async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update product' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to delete product' });
  }
});

module.exports = router;
