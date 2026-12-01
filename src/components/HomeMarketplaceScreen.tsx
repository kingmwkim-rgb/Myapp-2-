import { useMemo, useState } from 'react';
import {
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  Flame,
  ArrowUpRight,
} from 'lucide-react';
import type { ListingRow } from '../lib/supabase';
import type { CategoryFilter, RoutineCard, UserProfile } from '../types';
import { SafeImage } from './SafeImage';

interface HomeMarketplaceScreenProps {
  mode: 'home' | 'routine';
  profile: UserProfile;
  listings: ListingRow[];
  routines: RoutineCard[];
  isLoading: boolean;
  syncError: string | null;
  onRefresh: () => void;
  onSelectListing: (listing: ListingRow) => void;
  onToggleRoutineJoin: (routineId: string) => void;
  onOpenEnroll: () => void;
  recentNotice: string | null;
}

const CATEGORY_FILTERS: CategoryFilter[] = [
  '전체',
  '소분·공구',
  '무료나눔',
  '고단백 루틴',
  '마감임박',
];

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return '방금 전';
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

function getUrgencyBadgeStyle(badge: string): string {
  if (badge.includes('마감') || badge.includes('남음')) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  if (badge.includes('나눔')) {
    return 'bg-teal-50 text-teal-800 border-teal-200';
  }
  return 'bg-emerald-50 text-emerald-800 border-emerald-200';
}

export function HomeMarketplaceScreen({
  mode,
  profile,
  listings,
  routines,
  isLoading,
  syncError,
  onRefresh,
  onSelectListing,
  onToggleRoutineJoin,
  onOpenEnroll,
  recentNotice,
}: HomeMarketplaceScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(
    mode === 'routine' ? '고단백 루틴' : '전체'
  );
  const [selectedZone, setSelectedZone] = useState<string>('전체 권역');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (selectedCategory === '마감임박') {
        const urgent =
          item.urgency_badge.includes('마감') ||
          item.urgency_badge.includes('남음') ||
          item.urgency_badge.includes('오늘');
        if (!urgent) return false;
      } else if (selectedCategory !== '전체') {
        if (item.category !== selectedCategory) return false;
      }

      if (selectedZone !== '전체 권역' && item.campus_zone !== selectedZone) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchSeller = item.seller_name.toLowerCase().includes(q);
        const matchZone = item.campus_zone.toLowerCase().includes(q);
        if (!matchTitle && !matchSeller && !matchZone) return false;
      }

      return true;
    });
  }, [listings, selectedCategory, selectedZone, searchQuery]);

  return (
    <div className="space-y-6 pb-8">
      {/* Feedback banner after insert / action */}
      {recentNotice && (
        <div className="rounded-2xl bg-emerald-600 text-white px-4 py-3 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{recentNotice}</span>
          </div>
        </div>
      )}

      {/* Top Gap-Time Banner + Search */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white p-5 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100">
              <span className="inline-flex items-center gap-1 font-semibold bg-white/15 px-2.5 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                오늘 공강 {profile.gapSlots[0] || '화 13:30 - 15:00'}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {profile.campusZone}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-balance">
              {mode === 'routine'
                ? '공강 틈새 루틴 & 고단백 공구'
                : `${profile.nickname}님, 지금 공강에 바로 픽업할 수 있어요`}
            </h1>
            <p className="text-sm text-emerald-100/90">
              수업 사이 90분 안에 캠퍼스 안에서 소분 물품 픽업하고 포인트까지 챙기세요.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="닭가슴살, 프로틴, 후문 픽업 검색"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                aria-label="캠퍼스 권역 필터"
                className="h-11 px-3 rounded-xl bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-300"
              >
                <option value="전체 권역" className="text-slate-900">전체 권역</option>
                <option value="인하대/후문" className="text-slate-900">인하대/후문</option>
                <option value="인하공전" className="text-slate-900">인하공전</option>
                <option value="용현동·학익동" className="text-slate-900">용현동·학익동</option>
                <option value="주안역 자취촌" className="text-slate-900">주안역 자취촌</option>
              </select>

              <button
                type="button"
                onClick={onOpenEnroll}
                className="h-11 px-4 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>소분·루틴 모집</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Gap-Time Routine Cards */}
      <section aria-labelledby="routine-heading">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 id="routine-heading" className="text-base sm:text-lg font-bold text-slate-900">
              내 공강 맞춤 틈새 루틴 추천
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              13:30–15:00 공강 시간대에 참여 가능한 캠퍼스 메이트 루틴
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-700 font-mono-num">
            {profile.streakDays}일 연속 스트릭
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {routines.map((routine) => (
            <div
              key={routine.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 flex gap-4 items-center hover:border-emerald-300 transition-colors"
            >
              <SafeImage
                src={routine.imageUrl}
                alt={routine.title}
                className="w-24 h-24 sm:w-28 sm:h-24 rounded-xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium mb-1">
                  <span>{routine.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span>{routine.gapWindow}</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  {routine.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span className="truncate">{routine.spot}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num whitespace-nowrap">
                    {routine.participants}/{routine.maxParticipants}명
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-700 font-mono-num">
                    완료 시 +{routine.rewardPoints}P
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleRoutineJoin(routine.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      routine.joined
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    {routine.joined ? '루틴 참여중 ✓' : '공강 루틴 참여'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Filter Bar + Marketplace Feed */}
      <section aria-labelledby="feed-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {CATEGORY_FILTERS.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-800'
                  }`}
                >
                  {category === '마감임박' && (
                    <Flame className="w-3.5 h-3.5 inline-block mr-1 -mt-0.5" />
                  )}
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500 shrink-0">
            <span className="font-mono-num">총 {filteredListings.length}건</span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 text-slate-700 font-medium transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>새로고침</span>
            </button>
          </div>
        </div>

        {syncError && (
          <div className="mb-4 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
            실시간 피드 동기화 안내: {syncError} (기본 캠퍼스 데이터로 표시 중입니다)
          </div>
        )}

        {isLoading && filteredListings.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse space-y-3"
              >
                <div className="h-44 rounded-xl bg-slate-100" />
                <div className="h-4 w-3/4 bg-slate-100 rounded" />
                <div className="h-4 w-1/2 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
            <p className="text-base font-semibold text-slate-800">
              선택한 조건에 맞는 공구·나눔 글이 아직 없어요
            </p>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              첫 번째 미추홀구 캠퍼스 소분 메이트를 직접 모집해 보세요.
            </p>
            <button
              type="button"
              onClick={onOpenEnroll}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>새 소분·공구 등록하기</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredListings.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectListing(item)}
                className="group text-left bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:border-emerald-400 hover:shadow-sm transition-all flex flex-col"
              >
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <SafeImage
                    src={item.image_url}
                    alt={item.title}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  {item.urgency_badge && (
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg border text-xs font-semibold shadow-xs ${getUrgencyBadgeStyle(
                        item.urgency_badge
                      )}`}
                    >
                      {item.urgency_badge}
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
                      <span className="font-medium text-emerald-700">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.campus_zone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeTime(item.created_at)}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-end justify-between pt-2 border-t border-slate-100">
                    <div>
                      <div className="text-xs text-slate-500">{item.seller_name}</div>
                      <div className="text-lg font-extrabold text-slate-900 font-mono-num mt-0.5">
                        {item.price_krw === 0
                          ? '무료나눔'
                          : `${item.price_krw.toLocaleString('ko-KR')}원`}
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 group-hover:translate-x-0.5 transition-transform">
                      <span>상세보기</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
