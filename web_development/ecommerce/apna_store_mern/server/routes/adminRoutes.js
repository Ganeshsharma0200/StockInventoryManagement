import express from 'express';
import upload from '../middleware/upload.js';
import Product from '../models/Product.js';

const router = express.Router();

// Get all orders
router.get('/orders', (req, res) => {
  try {
    res.json({ message: 'Get all orders', orders: [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dashboard stats
router.get('/dashboard', (req, res) => {
  try {
    res.json({ message: 'Dashboard stats', stats: {} });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    res.json({ message: 'Admin login', email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all inventory
router.get('/inventory', async (req, res) => {
  try {
    const products = await Product.find({}, 'name stock');
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update stock
router.put('/inventory/:id', async (req, res) => {
  try {
    const { change } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send('Product not found');
    product.stock = Math.max(0, product.stock + change);
    await product.save();
    res.send('Stock updated');
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add Product with images and video
router.post(
  '/products',
  upload.fields([{ name: 'images', maxCount: 5 }, { name: 'video', maxCount: 1 }]),
  async (req, res) => {
    try {
      const { name, price, stock, description } = req.body;
      const newProduct = new Product({
        name,
        price,
        stock,
        description,
        images: req.files['images']?.map((f) => f.path),
        video: req.files['video']?.[0]?.path || '',
      });
      await newProduct.save();
      res.send('Product added');
    } catch (err) {
      console.error(err);
      res.status(500).send('Upload error');
    }
  }
);

export default router;
