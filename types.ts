export enum GameStatus {
  COLLECTION = 'Collection',
  WISHLIST = 'Wishlist',
  PLAYING = 'Playing',
  COMPLETED = 'Completed'
}

export interface Game {
  id: string;
  title: string;
  platform: string;
  status: GameStatus;
  coverUrl: string;
  description: string;
  rating?: number;
  releaseDate?: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  COLLECTION = 'COLLECTION',
  WISHLIST = 'WISHLIST',
  IMAGEN = 'IMAGEN',
  VEO = 'VEO',
  EDITOR = 'EDITOR'
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '4:3',
  WIDE = '16:9',
  TALL = '9:16'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}