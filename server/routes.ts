import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMcrFileSchema, type McrCommand, type ProcessingResult } from "@shared/schema";
import { z } from "zod";
import multer from "multer";

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    // Accept .mcr files and text files
    if (file.mimetype === 'text/plain' || file.originalname.endsWith('.mcr')) {
      cb(null, true);
    } else {
      cb(new Error('Only .mcr and text files are allowed'));
    }
  }
});

// MCR Parser functions
function parseMcrContent(content: string): McrCommand[] {
  const lines = content.split('\n');
  const commands: McrCommand[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
      return; // Skip empty lines and comments
    }

    const command: McrCommand = {
      line: index + 1,
      type: 'UNKNOWN',
      value: trimmed,
      original: line
    };

    // Parse MCR format: "Keyboard : <key> : KeyDown/KeyUp"
    const keyboardMatch = trimmed.match(/^Keyboard\s*:\s*(.+?)\s*:\s*(KeyDown|KeyUp)$/i);
    if (keyboardMatch) {
      command.type = 'KEY';
      command.value = `${keyboardMatch[1]} ${keyboardMatch[2]}`;
    }
    // Parse MCR format: "DELAY : <number>"
    else if (trimmed.match(/^DELAY\s*:\s*\d+$/i)) {
      command.type = 'DELAY';
      const delayMatch = trimmed.match(/^DELAY\s*:\s*(\d+)$/i);
      if (delayMatch) {
        command.value = `${delayMatch[1]}ms`;
      }
    }
    // Legacy format support - original patterns
    else if (trimmed.toUpperCase().startsWith('KEY:') || trimmed.toUpperCase().startsWith('SENDKEY:')) {
      command.type = 'KEY';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (trimmed.toUpperCase().startsWith('DELAY:') || trimmed.toUpperCase().startsWith('SLEEP:')) {
      command.type = 'DELAY';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (trimmed.toUpperCase().startsWith('TEXT:') || trimmed.toUpperCase().startsWith('SENDTEXT:')) {
      command.type = 'TEXT';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (trimmed.toUpperCase().startsWith('MOUSE:') || trimmed.toUpperCase().startsWith('CLICK:')) {
      command.type = 'MOUSE';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (/^\d+$/.test(trimmed)) {
      // Plain number is treated as delay
      command.type = 'DELAY';
      command.value = `${trimmed}ms`;
    }

    commands.push(command);
  });

  return commands;
}

function humanizeMcrContent(content: string): { humanizedContent: string; result: ProcessingResult } {
  const commands = parseMcrContent(content);
  let variationsApplied = 0;
  let delaysModified = 0;
  
  const humanizedCommands = commands.map((command, index) => {
    let newLine = command.original;

    // Humanize delays - handle MCR format "DELAY : 123"
    if (command.type === 'DELAY') {
      // For MCR format "DELAY : 123"
      const mcrDelayMatch = newLine.match(/^(DELAY\s*:\s*)(\d+)$/i);
      if (mcrDelayMatch) {
        const originalDelay = parseInt(mcrDelayMatch[2]);
        // Vary delay by ±10-50ms randomly
        const variation = Math.floor(Math.random() * 40) + 10; // 10-50ms
        const sign = Math.random() > 0.5 ? 1 : -1;
        const newDelay = Math.max(10, originalDelay + (variation * sign));
        
        newLine = mcrDelayMatch[1] + newDelay.toString();
        delaysModified++;
        variationsApplied++;
      }
      // For legacy format "DELAY:123" or plain numbers
      else {
        const delayMatch = command.value.match(/(\d+)/);
        if (delayMatch) {
          const originalDelay = parseInt(delayMatch[1]);
          const variation = Math.floor(Math.random() * 40) + 10;
          const sign = Math.random() > 0.5 ? 1 : -1;
          const newDelay = Math.max(10, originalDelay + (variation * sign));
          
          newLine = newLine.replace(/\d+/, newDelay.toString());
          delaysModified++;
          variationsApplied++;
        }
      }
    }

    // Add small random delays between keyboard actions (8% chance)
    if (command.type === 'KEY' && index < commands.length - 1 && Math.random() < 0.08) {
      const microDelay = 20 + Math.floor(Math.random() * 80); // 20-100ms
      newLine += `\nDELAY : ${microDelay}`;
      variationsApplied++;
    }

    // Occasionally simulate small hesitations before KeyDown events (5% chance)
    if (command.type === 'KEY' && command.value.includes('KeyDown') && Math.random() < 0.05) {
      const hesitation = 10 + Math.floor(Math.random() * 30); // 10-40ms hesitation
      newLine = `DELAY : ${hesitation}\n${newLine}`;
      variationsApplied++;
    }

    // Occasionally add small typing errors for text commands (3% chance)
    if (command.type === 'TEXT' && Math.random() < 0.03) {
      const textValue = command.value;
      if (textValue.length > 3) {
        // Add a small typo and correction
        const typoPos = Math.floor(Math.random() * textValue.length);
        const chars = 'abcdefghijklmnopqrstuvwxyz';
        const typoChar = chars[Math.floor(Math.random() * chars.length)];
        const withTypo = textValue.substring(0, typoPos) + typoChar + textValue.substring(typoPos);
        
        // Create correction sequence in MCR format
        const correctionLines = [
          newLine.replace(textValue, withTypo),
          `DELAY : ${50 + Math.floor(Math.random() * 100)}`,
          `Keyboard : BackSpace : KeyDown`,
          `DELAY : ${30 + Math.floor(Math.random() * 50)}`,
          `Keyboard : BackSpace : KeyUp`,
          `DELAY : ${20 + Math.floor(Math.random() * 30)}`,
          `Keyboard : ${textValue.charAt(typoPos)} : KeyDown`,
          `Keyboard : ${textValue.charAt(typoPos)} : KeyUp`
        ];
        
        variationsApplied += 5;
        return correctionLines.join('\n');
      }
    }

    return newLine;
  });

  const result: ProcessingResult = {
    success: true,
    variationsApplied,
    delaysModified
  };

  return {
    humanizedContent: humanizedCommands.join('\n'),
    result
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload multiple MCR files
  app.post('/api/files/upload', upload.array('files'), async (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ message: 'No files uploaded' });
      }

      const uploadedFiles = [];

      for (const file of req.files) {
        const content = file.buffer.toString('utf-8');
        const commands = parseMcrContent(content);
        
        const newFile = await storage.createMcrFile({
          originalName: file.originalname,
          content,
          humanizedContent: null,
          size: file.size,
          commandCount: commands.length,
          delayCount: commands.filter(c => c.type === 'DELAY').length,
          status: 'uploaded',
          variationsApplied: 0,
          delaysModified: 0,
        });

        uploadedFiles.push(newFile);
      }

      res.json(uploadedFiles);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: 'Failed to upload files' });
    }
  });

  // Get all files
  app.get('/api/files', async (req, res) => {
    try {
      const files = await storage.getAllMcrFiles();
      res.json(files);
    } catch (error) {
      console.error('Get files error:', error);
      res.status(500).json({ message: 'Failed to get files' });
    }
  });

  // Get file by ID
  app.get('/api/files/:id', async (req, res) => {
    try {
      const file = await storage.getMcrFile(req.params.id);
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }
      res.json(file);
    } catch (error) {
      console.error('Get file error:', error);
      res.status(500).json({ message: 'Failed to get file' });
    }
  });

  // Process/humanize a file
  app.post('/api/files/:id/humanize', async (req, res) => {
    try {
      const file = await storage.getMcrFile(req.params.id);
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      if (file.status === 'processing') {
        return res.status(409).json({ message: 'File is already being processed' });
      }

      // Update status to processing
      await storage.updateMcrFile(file.id, { status: 'processing' });

      // Simulate processing time (remove in real implementation)
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Humanize the content
      const { humanizedContent, result } = humanizeMcrContent(file.content);

      // Update file with results
      const updatedFile = await storage.updateMcrFile(file.id, {
        status: 'completed',
        humanizedContent,
        variationsApplied: result.variationsApplied,
        delaysModified: result.delaysModified,
        processedAt: new Date(),
      });

      res.json({ file: updatedFile, result });
    } catch (error) {
      console.error('Humanize error:', error);
      await storage.updateMcrFile(req.params.id, { status: 'error' });
      res.status(500).json({ message: 'Failed to humanize file' });
    }
  });

  // Download humanized file
  app.get('/api/files/:id/download', async (req, res) => {
    try {
      const file = await storage.getMcrFile(req.params.id);
      if (!file) {
        return res.status(404).json({ message: 'File not found' });
      }

      if (!file.humanizedContent) {
        return res.status(400).json({ message: 'File has not been humanized yet' });
      }

      storage.incrementDownloadCount();

      const filename = file.originalName.replace('.mcr', '_humanized.mcr');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'text/plain');
      res.send(file.humanizedContent);
    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({ message: 'Failed to download file' });
    }
  });

  // Delete file
  app.delete('/api/files/:id', async (req, res) => {
    try {
      const success = await storage.deleteMcrFile(req.params.id);
      if (!success) {
        return res.status(404).json({ message: 'File not found' });
      }
      res.json({ message: 'File deleted successfully' });
    } catch (error) {
      console.error('Delete error:', error);
      res.status(500).json({ message: 'Failed to delete file' });
    }
  });

  // Get statistics
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error('Stats error:', error);
      res.status(500).json({ message: 'Failed to get statistics' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
