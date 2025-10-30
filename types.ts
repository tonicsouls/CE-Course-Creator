
export enum Feature {
  MyCourses = 'MyCourses',
  CourseWizard = 'CourseWizard',
  ContentLibrary = 'ContentLibrary',
  CourseGenerator = 'CourseGenerator',
  ImageGeneration = 'ImageGeneration',
  ImageEditing = 'ImageEditing',
  VideoGeneration = 'VideoGeneration',
  TextToSpeech = 'TextToSpeech',
  Chatbot = 'Chatbot',
  LiveConversation = 'LiveConversation',
  ImageAnalysis = 'ImageAnalysis',
  VideoAnalysis = 'VideoAnalysis',
  AudioTranscription = 'AudioTranscription',
  QuickResponse = 'QuickResponse',
}

export enum UserRole {
    Creator = 'Creator',
    Learner = 'Learner',
    Admin = 'Admin',
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// New unified Asset structure
export enum AssetType {
  Image = 'Image',
  Video = 'Video',
  Audio = 'Audio',
  Text = 'Text',
  SourceDocument = 'SourceDocument',
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  // data can be base64 data URI, blob URL, or raw text content
  data: string; 
  // mimeType is useful for images/videos/audio
  mimeType?: string;
}

// New 3-tiered course structure
export interface Focus {
  id: string;
  title: string;
  assetIds: string[]; // Links to assets
}

export interface Subject {
  id: string;
  title: string;
  focuses: Focus[];
}

export interface Module {
  id: string;
  title: string;
  subjects: Subject[];
}

export interface Course {
  id:string;
  title: string;
  description: string;
  modules: Module[];
  theme: 'professional' | 'vibrant' | 'modern';
  sourceDocumentId?: string; // Link to the source document asset
}

// AI Response Structure
export interface FocusFromAI {
  title: string;
  content: string;
}
export interface SubjectFromAI {
  title: string;
  focuses: FocusFromAI[];
}
export interface ModuleFromAI {
  title: string;
  subjects: SubjectFromAI[];
}
export interface CourseStructureFromAI {
  description: string;
  modules: ModuleFromAI[];
}