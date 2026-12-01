export type MainTab = 'home' | 'routine' | 'enroll' | 'chat' | 'my';

export type CategoryFilter =
  | '전체'
  | '소분·공구'
  | '무료나눔'
  | '고단백 루틴'
  | '마감임박';

export type CampusZone =
  | '인하대/후문'
  | '인하공전'
  | '용현동·학익동'
  | '주안역 자취촌';

export type OnboardingInterest =
  | '공강 틈새 루틴'
  | '자취 고단백·간편식'
  | '소분·절약·나눔';

export interface UserProfile {
  nickname: string;
  email: string;
  emailVerified: boolean;
  studentIdVerified: boolean;
  department: string;
  campusZone: CampusZone;
  interests: OnboardingInterest[];
  points: number;
  streakDays: number;
  checkedInToday: boolean;
  mannerScore: number;
  savedMoneyKrw: number;
  completedSplits: number;
  gapSlots: string[];
  keywordAlerts: string[];
}

export interface RoutineCard {
  id: string;
  title: string;
  duration: string;
  gapWindow: string;
  spot: string;
  participants: number;
  maxParticipants: number;
  rewardPoints: number;
  category: string;
  imageUrl: string;
  joined?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner' | 'system';
  text: string;
  timestamp: string;
}

export interface ActiveDealChat {
  id: string;
  listingId: string;
  listingTitle: string;
  priceKrw: number;
  imageUrl: string;
  partnerName: string;
  partnerVerified: boolean;
  partnerManner: number;
  pickupSpot: string;
  pickupTime: string;
  escrowStatus: '보관중' | '픽업완료';
  reminderEnabled: boolean;
  messages: ChatMessage[];
}
