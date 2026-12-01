import type { ListingRow } from '../lib/supabase';
import type { ActiveDealChat, RoutineCard, UserProfile } from '../types';

export const ASSET_IMAGES = {
  chickenBreast: '/src/assets/images/listing_chicken_breast_1796116591491.jpg',
  proteinShake: '/src/assets/images/listing_protein_shake_1796116592193.jpg',
  bulkGrocery: '/src/assets/images/listing_bulk_grocery_1796116592278.jpg',
  campusRoutine: '/src/assets/images/listing_campus_routine_1796116592876.jpg',
  campusMap: '/src/assets/images/campus_pickup_map_1796116593039.jpg',
  studentAvatar: '/src/assets/images/avatar_inha_student_1796116595029.jpg',
} as const;

export const PICKUP_SPOTS = [
  '인하대 후문 CU 앞',
  '학생회관 1층 로비',
  '정석학술정보관 정문',
  '인하공전 본관 앞',
  '용현동 자취방 1층 로비',
];

export const GAP_PICKUP_TIMES = [
  '오늘 13:30 (공강 시작)',
  '오늘 14:00',
  '오늘 14:30',
  '오늘 17:45 (하교 직후)',
];

export const PHOTO_PRESETS = [
  {
    label: '수비드 닭가슴살·샐러드',
    url: ASSET_IMAGES.chickenBreast,
  },
  {
    label: '프로틴 셰이크·텀블러',
    url: ASSET_IMAGES.proteinShake,
  },
  {
    label: '자취 장보기·밀키트 소분',
    url: ASSET_IMAGES.bulkGrocery,
  },
  {
    label: '캠퍼스 공강 루틴 모임',
    url: ASSET_IMAGES.campusRoutine,
  },
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  nickname: '용현동프로자취러',
  email: '20231245@inha.edu',
  emailVerified: true,
  studentIdVerified: true,
  department: '인하대 컴퓨터공학과 · 23학번',
  campusZone: '인하대/후문',
  interests: ['자취 고단백·간편식', '소분·절약·나눔', '공강 틈새 루틴'],
  points: 2450,
  streakDays: 14,
  checkedInToday: false,
  mannerScore: 99.2,
  savedMoneyKrw: 128400,
  completedSplits: 19,
  gapSlots: ['화 13:30 - 15:00 (90분)', '목 15:00 - 16:30 (90분)', '금 11:00 - 12:30 (90분)'],
  keywordAlerts: ['닭가슴살', '프로틴', '오트밀크', '햇반'],
};

export const INITIAL_ROUTINES: RoutineCard[] = [
  {
    id: 'routine-1',
    title: '인경호 20분 파워워킹 + 프로틴 루틴',
    duration: '25분 코스',
    gapWindow: '13:30 - 14:00',
    spot: '인경호 팔각정 앞',
    participants: 3,
    maxParticipants: 4,
    rewardPoints: 80,
    category: '고단백 루틴',
    imageUrl: ASSET_IMAGES.campusRoutine,
    joined: false,
  },
  {
    id: 'routine-2',
    title: '정석 45분 딥워크 & 토익 단어 챌린지',
    duration: '45분 집중',
    gapWindow: '14:00 - 14:45',
    spot: '정석학술정보관 2층 라운지',
    participants: 5,
    maxParticipants: 6,
    rewardPoints: 100,
    category: '공강 틈새 루틴',
    imageUrl: ASSET_IMAGES.proteinShake,
    joined: false,
  },
];

export const FALLBACK_STARTER_LISTINGS: ListingRow[] = [
  {
    id: 'starter-1',
    title: '수비드 허브 닭가슴살 150g × 4팩 + 샐러드팩 소분',
    price_krw: 6800,
    category: '고단백 루틴',
    seller_name: '후문헬스메이트',
    campus_zone: '인하대/후문',
    urgency_badge: '1자리 남음',
    image_url: ASSET_IMAGES.chickenBreast,
    created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: 'starter-2',
    title: '식물성 프로틴 셰이크 파우치 3종 (초코·바닐라·말차) 소분',
    price_krw: 4500,
    category: '소분·공구',
    seller_name: '하이테크자취생',
    campus_zone: '용현동·학익동',
    urgency_badge: '마감임박',
    image_url: ASSET_IMAGES.proteinShake,
    created_at: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
  },
  {
    id: 'starter-3',
    title: '코스트코 오틀리 바리스타 1L + 제주 감귤 1kg + 밀키트 2종 반반',
    price_krw: 9200,
    category: '소분·공구',
    seller_name: '주안자취방장',
    campus_zone: '주안역 자취촌',
    urgency_badge: '오늘픽업',
    image_url: ASSET_IMAGES.bulkGrocery,
    created_at: new Date(Date.now() - 1000 * 60 * 58).toISOString(),
  },
  {
    id: 'starter-4',
    title: '종강 전 냉장고 정리! 미개봉 냉동 닭가슴살 소시지 2팩 나눔',
    price_krw: 0,
    category: '무료나눔',
    seller_name: '인하공전24',
    campus_zone: '인하공전',
    urgency_badge: '무료나눔',
    image_url: ASSET_IMAGES.chickenBreast,
    created_at: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
];

export const INITIAL_CHATS: ActiveDealChat[] = [
  {
    id: 'chat-default-1',
    listingId: 'starter-1',
    listingTitle: '수비드 허브 닭가슴살 150g × 4팩 + 샐러드팩 소분',
    priceKrw: 6800,
    imageUrl: ASSET_IMAGES.chickenBreast,
    partnerName: '후문헬스메이트',
    partnerVerified: true,
    partnerManner: 99.4,
    pickupSpot: '인하대 후문 CU 앞',
    pickupTime: '오늘 13:30 (공강 시작)',
    escrowStatus: '보관중',
    reminderEnabled: true,
    messages: [
      {
        id: 'm-1',
        sender: 'system',
        text: '안심 에스크로 결제 금액 6,800원이 안전하게 보관되었습니다.',
        timestamp: '12:42',
      },
      {
        id: 'm-2',
        sender: 'partner',
        text: '안녕하세요! 오늘 오전 배송 온 수비드 팩이라 상태 완전 신선해요. 13:30 공강 때 후문 CU 앞 가능하신가요?',
        timestamp: '12:44',
      },
      {
        id: 'm-3',
        sender: 'me',
        text: '네! 5호관 수업 끝나고 바로 13:30에 후문 CU 앞으로 나가겠습니다.',
        timestamp: '12:46',
      },
    ],
  },
];
