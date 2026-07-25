import { IStorage } from './storage';
import CategoryModel, { ICategory } from './models/category';

export class MongoStorage implements IStorage {
  // Implement only category methods for now
  async getCategories() {
    return await CategoryModel.find().lean();
  }

  async getCategoryById(id: number) {
    // Assuming id is a MongoDB ObjectId string
    return await CategoryModel.findById(id).lean();
  }

  async createCategory(category: any) {
    const created = await CategoryModel.create(category);
    return created.toObject();
  }

  async updateCategory(id: number, categoryData: any) {
    return await CategoryModel.findByIdAndUpdate(id, categoryData, { new: true }).lean();
  }

  async deleteCategory(id: number) {
    const result = await CategoryModel.findByIdAndDelete(id);
    return !!result;
  }

  // All other methods throw for now
  [key: string]: any;
}