
import { Part } from '@google/genai';

/**
 * Converts a base64 data URL into a Part object for the Gemini API.
 * @param dataUrl The base64 data URL (e.g., "data:image/png;base64,...").
 * @returns A Part object for the Gemini API.
 */
export const base64ToGenerativePart = (dataUrl: string): Part => {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid data URL format");
  }
  const mimeType = match[1];
  const data = match[2];

  return {
    inlineData: {
      mimeType,
      data,
    },
  };
};


/**
 * Converts a File object to a base64 string.
 * @param file The File object to convert.
 * @returns A promise that resolves with the base64 encoded string.
 */
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // result is a data URL (e.g., "data:image/png;base64,iVBORw0KGgo...")
      // We need to strip the prefix
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Converts a File object into a Part object for the Gemini API.
 * @param file The File object.
 * @returns A promise that resolves with a Part object.
 */
export const fileToGenerativePart = async (file: File): Promise<Part> => {
    const base64Data = await fileToBase64(file);
    return {
        inlineData: {
            data: base64Data,
            mimeType: file.type
        }
    }
}
