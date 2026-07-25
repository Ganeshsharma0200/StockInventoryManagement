import {
  users, type User, type InsertUser,
  datasets, type Dataset, type InsertDataset,
  insights, type Insight, type InsertInsight,
  messages, type Message, type InsertMessage,
  visualizations, type Visualization, type InsertVisualization
} from "@shared/schema";
import { db } from "./db";
import { and, eq } from "drizzle-orm";

// Storage interface with all CRUD operations
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User | undefined>;
  
  // Dataset methods
  getDataset(id: number): Promise<Dataset | undefined>;
  getDatasetsByUser(userId: number): Promise<Dataset[]>;
  createDataset(dataset: InsertDataset): Promise<Dataset>;
  updateDataset(id: number, dataset: Partial<Dataset>): Promise<Dataset | undefined>;
  deleteDataset(id: number): Promise<boolean>;
  
  // Insight methods
  getInsight(id: number): Promise<Insight | undefined>;
  getInsightsByDataset(datasetId: number): Promise<Insight[]>;
  createInsight(insight: InsertInsight): Promise<Insight>;
  updateInsight(id: number, insight: Partial<Insight>): Promise<Insight | undefined>;
  deleteInsight(id: number): Promise<boolean>;
  
  // Message methods
  getMessage(id: number): Promise<Message | undefined>;
  getMessagesByUser(userId: number): Promise<Message[]>;
  getMessagesByDataset(datasetId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // Visualization methods
  getVisualization(id: number): Promise<Visualization | undefined>;
  getVisualizationsByDataset(datasetId: number): Promise<Visualization[]>;
  getVisualizationsByUser(userId: number): Promise<Visualization[]>;
  createVisualization(visualization: InsertVisualization): Promise<Visualization>;
  updateVisualization(id: number, visualization: Partial<Visualization>): Promise<Visualization | undefined>;
  deleteVisualization(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  
  async updateUser(id: number, userUpdate: Partial<User>): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set(userUpdate)
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }
  
  // Dataset methods
  async getDataset(id: number): Promise<Dataset | undefined> {
    const [dataset] = await db.select().from(datasets).where(eq(datasets.id, id));
    return dataset;
  }
  
  async getDatasetsByUser(userId: number): Promise<Dataset[]> {
    return await db.select().from(datasets).where(eq(datasets.userId, userId));
  }
  
  async createDataset(insertDataset: InsertDataset): Promise<Dataset> {
    const [dataset] = await db
      .insert(datasets)
      .values(insertDataset)
      .returning();
    return dataset;
  }
  
  async updateDataset(id: number, datasetUpdate: Partial<Dataset>): Promise<Dataset | undefined> {
    const now = new Date();
    const [updatedDataset] = await db
      .update(datasets)
      .set({ ...datasetUpdate, lastModified: now })
      .where(eq(datasets.id, id))
      .returning();
    return updatedDataset;
  }
  
  async deleteDataset(id: number): Promise<boolean> {
    const result = await db
      .delete(datasets)
      .where(eq(datasets.id, id));
    return result.rowCount > 0;
  }
  
  // Insight methods
  async getInsight(id: number): Promise<Insight | undefined> {
    const [insight] = await db.select().from(insights).where(eq(insights.id, id));
    return insight;
  }
  
  async getInsightsByDataset(datasetId: number): Promise<Insight[]> {
    return await db.select().from(insights).where(eq(insights.datasetId, datasetId));
  }
  
  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const [insight] = await db
      .insert(insights)
      .values(insertInsight)
      .returning();
    return insight;
  }
  
  async updateInsight(id: number, insightUpdate: Partial<Insight>): Promise<Insight | undefined> {
    const [updatedInsight] = await db
      .update(insights)
      .set(insightUpdate)
      .where(eq(insights.id, id))
      .returning();
    return updatedInsight;
  }
  
  async deleteInsight(id: number): Promise<boolean> {
    const result = await db
      .delete(insights)
      .where(eq(insights.id, id));
    return result.rowCount > 0;
  }
  
  // Message methods
  async getMessage(id: number): Promise<Message | undefined> {
    const [message] = await db.select().from(messages).where(eq(messages.id, id));
    return message;
  }
  
  async getMessagesByUser(userId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.userId, userId));
  }
  
  async getMessagesByDataset(datasetId: number): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.datasetId, datasetId))
      .orderBy(messages.timestamp);
  }
  
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(insertMessage)
      .returning();
    return message;
  }
  
  // Visualization methods
  async getVisualization(id: number): Promise<Visualization | undefined> {
    const [visualization] = await db.select().from(visualizations).where(eq(visualizations.id, id));
    return visualization;
  }
  
  async getVisualizationsByDataset(datasetId: number): Promise<Visualization[]> {
    return await db.select().from(visualizations).where(eq(visualizations.datasetId, datasetId));
  }
  
  async getVisualizationsByUser(userId: number): Promise<Visualization[]> {
    return await db.select().from(visualizations).where(eq(visualizations.userId, userId));
  }
  
  async createVisualization(insertVisualization: InsertVisualization): Promise<Visualization> {
    const [visualization] = await db
      .insert(visualizations)
      .values(insertVisualization)
      .returning();
    return visualization;
  }
  
  async updateVisualization(id: number, visualizationUpdate: Partial<Visualization>): Promise<Visualization | undefined> {
    const [updatedVisualization] = await db
      .update(visualizations)
      .set(visualizationUpdate)
      .where(eq(visualizations.id, id))
      .returning();
    return updatedVisualization;
  }
  
  async deleteVisualization(id: number): Promise<boolean> {
    const result = await db
      .delete(visualizations)
      .where(eq(visualizations.id, id));
    return result.rowCount > 0;
  }
}

// Replace MemStorage with DatabaseStorage
export const storage = new DatabaseStorage();
