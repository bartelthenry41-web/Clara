export interface UploadedFile {
  id: string;
  file: File;
  content: string | null; // Text content or Base64 string for images
  type: 'text' | 'image' | 'unknown';
  previewUrl?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  isError?: boolean;
}

export enum FileSlot {
  ONE = 'ONE',
  TWO = 'TWO'
}
