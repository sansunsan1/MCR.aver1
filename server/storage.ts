import { type McrFile, type InsertMcrFile, type ProcessingResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getMcrFile(id: string): Promise<McrFile | undefined>;
  getAllMcrFiles(): Promise<McrFile[]>;
  createMcrFile(file: InsertMcrFile): Promise<McrFile>;
  updateMcrFile(id: string, updates: Partial<McrFile>): Promise<McrFile | undefined>;
  deleteMcrFile(id: string): Promise<boolean>;
  getStats(): Promise<{
    totalFiles: number;
    processedFiles: number;
    totalCommands: number;
    downloads: number;
  }>;
}

export class MemStorage implements IStorage {
  private files: Map<string, McrFile>;
  private downloadCount: number = 0;

  constructor() {
    this.files = new Map();
  }

  async getMcrFile(id: string): Promise<McrFile | undefined> {
    return this.files.get(id);
  }

  async getAllMcrFiles(): Promise<McrFile[]> {
    return Array.from(this.files.values()).sort((a, b) => 
      new Date(b.uploadedAt!).getTime() - new Date(a.uploadedAt!).getTime()
    );
  }

  async createMcrFile(insertFile: InsertMcrFile): Promise<McrFile> {
    const id = randomUUID();
    const now = new Date();
    const file: McrFile = {
      ...insertFile,
      id,
      uploadedAt: now,
      processedAt: null,
      status: insertFile.status || 'uploaded',
      variationsApplied: insertFile.variationsApplied || 0,
      delaysModified: insertFile.delaysModified || 0,
      humanizedContent: insertFile.humanizedContent || null,
    };
    this.files.set(id, file);
    return file;
  }

  async updateMcrFile(id: string, updates: Partial<McrFile>): Promise<McrFile | undefined> {
    const existing = this.files.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    this.files.set(id, updated);
    return updated;
  }

  async deleteMcrFile(id: string): Promise<boolean> {
    return this.files.delete(id);
  }

  async getStats(): Promise<{
    totalFiles: number;
    processedFiles: number;
    totalCommands: number;
    downloads: number;
  }> {
    const files = Array.from(this.files.values());
    return {
      totalFiles: files.length,
      processedFiles: files.filter(f => f.status === 'completed').length,
      totalCommands: files.reduce((sum, f) => sum + f.commandCount, 0),
      downloads: this.downloadCount,
    };
  }

  incrementDownloadCount(): void {
    this.downloadCount++;
  }
}

export const storage = new MemStorage();
