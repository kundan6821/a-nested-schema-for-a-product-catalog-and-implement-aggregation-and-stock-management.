const mongoose = require('mongoose');
const Product = require('./Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://kundan6821_db_user:kundan123@cluster.d84a87x.mongodb.net/ecommerce';

async function main() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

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

    console.log('Created Product:');
    console.log(JSON.stringify(product.toObject(), null, 2));

    await product.addReview(new mongoose.Types.ObjectId(), 4, 'Good quality');
    console.log('\n\nAfter adding review - Avg Rating:', product.avgRating);

    await product.updateStock('HP-BL-001', -2);
    console.log('After stock update - Black variant stock:', product.variants[0].stock);

    await Product.create({
      name: 'Wireless Mouse',
      category: 'Electronics',
      variants: [{ sku: 'MS-BL-001', color: 'Black', price: 29.99, stock: 50 }],
      reviews: [{ userId: new mongoose.Types.ObjectId(), rating: 4, comment: 'Great value' }],
      avgRating: 4
    });

    console.log('\n\nTop Rated Products:');
    const topRated = await Product.getTopRated(5);
    console.log(JSON.stringify(topRated, null, 2));

    console.log('\n\nCategory Statistics:');
    const stats = await Product.getCategoryStats();
    console.log(JSON.stringify(stats, null, 2));

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.connection.close();
  }
}

main();
