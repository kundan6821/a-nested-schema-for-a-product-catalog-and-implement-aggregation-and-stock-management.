const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  color: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 }
}, { _id: false });

const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true, index: true },
  variants: [variantSchema],
  reviews: [reviewSchema],
  avgRating: { type: Number, default: 0 }
}, { timestamps: true });

productSchema.index({ name: 'text' });
productSchema.index({ 'variants.sku': 1 });

productSchema.methods.updateStock = async function(sku, quantity) {
  const variant = this.variants.find(v => v.sku === sku);
  if (!variant) throw new Error('Variant not found');
  variant.stock += quantity;
  if (variant.stock < 0) throw new Error('Insufficient stock');
  return this.save();
};

productSchema.methods.addReview = async function(userId, rating, comment) {
  this.reviews.push({ userId, rating, comment });
  this.avgRating = this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length;
  return this.save();
};

productSchema.statics.getTopRated = function(limit = 10) {
  return this.aggregate([
    { $match: { avgRating: { $gte: 4 } } },
    { $sort: { avgRating: -1 } },
    { $limit: limit },
    { $project: { name: 1, category: 1, avgRating: 1, reviewCount: { $size: '$reviews' } } }
  ]);
};

productSchema.statics.getCategoryStats = function() {
  return this.aggregate([
    { $unwind: '$variants' },
    { $group: {
      _id: '$category',
      totalProducts: { $addToSet: '$_id' },
      avgPrice: { $avg: '$variants.price' },
      totalStock: { $sum: '$variants.stock' }
    }},
    { $project: {
      category: '$_id',
      productCount: { $size: '$totalProducts' },
      avgPrice: 1,
      totalStock: 1
    }}
  ]);
};

module.exports = mongoose.model('Product', productSchema);
