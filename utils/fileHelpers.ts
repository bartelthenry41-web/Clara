import { UploadedFile } from '../types';

export const readFileContent = (file: File): Promise<{ content: string; type: 'text' | 'image' | 'unknown' }> => {
  return new Promise((resolve, reject) => {
    const isImage = file.type.startsWith('image/');
    const isText = file.type.startsWith('text/') || 
                   file.name.endsWith('.json') || 
                   file.name.endsWith('.csv') || 
                   file.name.endsWith('.md') ||
                   file.name.endsWith('.js') ||
                   file.name.endsWith('.ts') ||
                   file.name.endsWith('.tsx') ||
                   file.name.endsWith('.py');

    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result as string;
      
      if (isImage) {
        // Remove the data URL prefix for API usage later, but keep it for preview if needed
        // For the API, we usually need the pure base64. 
        // We will store the full DataURL in the state for preview, and strip it for the API.
        resolve({ content: result, type: 'image' });
      } else {
        resolve({ content: result, type: 'text' });
      }
    };

    reader.onerror = (error) => reject(error);

    if (isImage) {
      reader.readAsDataURL(file);
    } else {
      // Default to text for everything else to attempt to read code/csv/logs
      reader.readAsText(file);
    }
  });
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
