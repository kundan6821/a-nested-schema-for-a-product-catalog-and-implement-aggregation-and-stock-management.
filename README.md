# E-commerce Catalog - Experiment 2.1.3

## Setup Instructions

1. Install dependencies:
   ```
   npm install
   ```

2. Update MongoDB connection string in `index.js` (line 4):
   - For local: `mongodb://localhost:27017/ecommerce`
   - For Atlas: `mongodb+srv://<username>:<password>@cluster.mongodb.net/ecommerce`

3. Run the application:
   ```
   npm start
   ```

## Features Implemented

- **Nested Schemas**: Variants and reviews embedded in product documents
- **Aggregation Queries**: Top-rated products and category statistics
- **Indexes**: Text search on name, category index, SKU index
- **Stock Management**: Atomic stock update methods
- **Review System**: Add reviews with automatic average rating calculation

## Key Methods

- `updateStock(sku, quantity)` - Update variant stock atomically
- `addReview(userId, rating, comment)` - Add review and recalculate average
- `getTopRated(limit)` - Aggregation for top-rated products
- `getCategoryStats()` - Aggregation for category-wise statistics

## Viva Voce Answers

### 1. Nested vs referenced documents—when to use which?

**Nested (Embedded):**
- Use when data is always accessed together (variants, reviews with products)
- One-to-few relationships
- Data doesn't need to be queried independently
- Better read performance (single query)

**Referenced:**
- Use for one-to-many or many-to-many relationships
- Data needs independent querying
- Document size concerns (16MB limit)
- Data shared across multiple documents

### 2. How does the aggregation pipeline work?

The aggregation pipeline processes documents through stages:
- **$match**: Filters documents (like WHERE in SQL)
- **$group**: Groups documents and performs calculations
- **$sort**: Orders results
- **$project**: Shapes output, includes/excludes fields
- **$unwind**: Deconstructs arrays into separate documents
- **$limit**: Restricts number of results

Each stage transforms data and passes to the next stage sequentially.

### 3. Indexing strategies for e-commerce performance?

- **Category index**: Fast filtering by category
- **Text index**: Full-text search on product names
- **SKU index**: Quick variant lookups
- **Compound indexes**: For common query combinations (category + price)
- **Sparse indexes**: For optional fields
- **TTL indexes**: For temporary data (cart items)

Trade-off: Indexes improve read speed but slow down writes and use storage.

### 4. How to handle product variant changes?

- **Add variant**: Push to variants array
- **Update variant**: Use positional operator `$` or `arrayFilters`
- **Remove variant**: Use `$pull` operator
- **Atomic updates**: Use `findOneAndUpdate` with appropriate operators
- **Validation**: Ensure SKU uniqueness within product
- **History tracking**: Consider separate collection for audit trail

### 5. What are atomic operations in stock management?

Atomic operations ensure consistency in concurrent environments:
- **$inc**: Increment/decrement stock in single operation
- **findOneAndUpdate**: Read and update in one atomic operation
- **Optimistic locking**: Use version field to detect conflicts
- **Transactions**: Multi-document ACID operations (MongoDB 4.0+)

Example: `Product.updateOne({ 'variants.sku': sku }, { $inc: { 'variants.$.stock': -1 } })`

This prevents race conditions where two simultaneous purchases could oversell inventory.
