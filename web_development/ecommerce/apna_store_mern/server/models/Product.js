import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  stock: Number,
  description: String,
  images: [String],
  video: String,
});

export default mongoose.model('Product', productSchema);
