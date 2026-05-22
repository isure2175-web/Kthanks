export interface SimulatedTimer {
  id: string;
  duration: number; // in seconds
  remaining: number; // in seconds
  timezone: string;
  completesAt: Date;
  active: boolean;
}

export interface TelegramMessage {
  id: string;
  sender: 'user' | 'bot';
  senderName: string;
  avatarColor: string;
  content: string;
  timestamp: string;
  isCountdown?: boolean;
  timerId?: string;
}

export interface CommandPreset {
  command: string;
  description: string;
  color: string;
}
