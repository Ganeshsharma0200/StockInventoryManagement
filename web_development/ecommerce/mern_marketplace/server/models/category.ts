import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  description?: string;
  imageUrl?: string;
  icon?: string;
}

const CategorySchema: Schema = new Schema({
  name: { type: String, required: true },
  description: { type: String },
  imageUrl: { type: String },
  icon: { type: String },
});

export default mongoose.model<ICategory>('Category', CategorySchema);