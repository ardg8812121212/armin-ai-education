export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  isError?: boolean;
  isLoading?: boolean;
  timestamp: number;
  sources?: string[]; // For grounding/Google Search results
  relatedStepDetails?: string; // Content for "Show Steps"
}

export enum AppMode {
  GENERAL_CHAT = 'general_chat',
  EXPERT_ASSISTANT = 'expert_assistant',
  FILE_QNA = 'file_qna',
  IMAGE_GENERATION = 'image_generation',
  SETTINGS = 'settings'
}

export enum ExpertType {
  MATHEMATICIAN = 'mathematician',
  PHYSICIST = 'physicist',
  CHEMIST = 'chemist',
  PROGRAMMER = 'programmer',
  COUNSELOR = 'counselor',
  HISTORIAN = 'historian'
}

export interface AppSettings {
  modelName: string;
  temperature: number;
  enableGoogleSearch: boolean;
  userName: string;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export type FileUploadState = 'idle' | 'uploading' | 'processing' | 'ready' | 'error';

export interface UploadedFile {
  name: string;
  mimeType: string;
  data: string; // Base64
}
