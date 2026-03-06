const mongoose = require('mongoose');
const express = require('express');
const Product = require('./Product');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://kundan6821_db_user:kundan123@cluster.d84a87x.mongodb.net/ecommerce';

mongoose.connect(MONGODB_URI).then(() => {
  console.log('Connected to MongoDB');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

app.get('/', async (req, res) => {
  try {
    await Product.deleteMany({});

    const product = await Product.create({
      name: 'Premium Headphones',
      category: 'Electronics',
      variants: [
        { sku: 'HP-BL-001', color: 'Black', price: 199.99, stock: 15 },
        { sku: 'HP-WH-001', color: 'White', price: 209.99, stock: 8 }
      ],
      reviews: [
        { userId: new mongoose.Types.ObjectId('65f4a8b7c1e6a8c1f4b8c7d1'), rating: 5, comment: 'Excellent sound quality' }
      ],
      avgRating: 5
    });

    await product.addReview(new mongoose.Types.ObjectId(), 4, 'Good quality');
    await product.updateStock('HP-BL-001', -2);

    await Product.create({
      name: 'Wireless Mouse',
      category: 'Electronics',
      variants: [{ sku: 'MS-BL-001', color: 'Black', price: 29.99, stock: 50 }],
      reviews: [{ userId: new mongoose.Types.ObjectId(), rating: 4, comment: 'Great value' }],
      avgRating: 4
    });

    const topRated = await Product.getTopRated(5);
    const stats = await Product.getCategoryStats();

    res.json({ product, topRated, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
