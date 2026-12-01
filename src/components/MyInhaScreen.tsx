import { useState } from 'react';
import {
  Award,
  Bell,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  Flame,
  Lock,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type { UserProfile } from '../types';
import { ASSET_IMAGES } from '../data/campusData';
import { SafeImage } from './SafeImage';

interface MyInhaScreenProps {
  profile: UserProfile;
  onStreakCheckIn: () => void;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onOpenOnboarding: () => void;
}

const CAMPUS_BADGES = [
  {
    name: '칼같은 공강약속',
    desc: '픽업 지각 0회 달성',
    icon: Clock,
  },
  {
    name: '고단백 루티너',
    desc: '단백질 공구 10회 이상',
    icon: Flame,
  },
  {
    name: '후문 소분마스터',
    desc: '인하대 후문 총대 5회',
    icon: Award,
  },
  {
    name: '친절한 자취메이트',
    desc: '후기 만점 15회 연속',
    icon: ShieldCheck,
  },
];

type ActiveSettingDrawer =
  | null
  | 'timetable'
  | 'keywords'
  | 'escrow'
  | 'security';

export function MyInhaScreen({
  profile,
  onStreakCheckIn,
  onUpdateProfile,
  onOpenOnboarding,
}: MyInhaScreenProps) {
  const [openDrawer, setOpenDrawer] = useState<ActiveSettingDrawer>(null);
  const [newKeyword, setNewKeyword] = useState('');
  const [newGapSlot, setNewGapSlot] = useState('');

  const handleAddKeyword = () => {
    const trimmed = newKeyword.trim();
    if (!trimmed || profile.keywordAlerts.includes(trimmed)) return;
    onUpdateProfile({ keywordAlerts: [...profile.keywordAlerts, trimmed] });
    setNewKeyword('');
  };

  const handleAddGapSlot = () => {
    const trimmed = newGapSlot.trim();
    if (!trimmed) return;
    onUpdateProfile({ gapSlots: [...profile.gapSlots, trimmed] });
    setNewGapSlot('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Top Profile & Today's Gap-Time Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <SafeImage
                src={ASSET_IMAGES.studentAvatar}
                alt={profile.nickname}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-emerald-200 shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-900">
                    {profile.nickname}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    @inha.edu 인증
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {profile.department} · {profile.campusZone}
                </p>
                <div className="text-xs font-semibold text-emerald-700 font-mono-num mt-1.5">
                  보유 포인트 {profile.points.toLocaleString('ko-KR')}P
                </div>
              </div>
            </div>
          </div>

          {/* Today's Gap Info */}
          <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/70 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-emerald-800">오늘 내 공강 안내</div>
              <div className="text-sm sm:text-base font-bold text-emerald-950 mt-0.5">
                {profile.gapSlots[0] || '화 13:30 - 15:00 (90분 공강)'}
              </div>
            </div>
            <span className="text-xs font-medium text-emerald-700">
              하이테크관 ↔ 후문 4분 거리
            </span>
          </div>
        </section>

        {/* 14-Day Streak Check-In Card */}
        <section className="lg:col-span-5 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-semibold">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                공강 루틴 스트릭
              </span>
              <span className="text-xs text-emerald-100 font-mono-num">
                이번 달 개근 94%
              </span>
            </div>

            <div className="mt-4">
              <div className="text-3xl font-extrabold font-mono-num">
                {profile.streakDays}일 연속 달성
              </div>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
                매일 공강 체크인으로 자취 식비 포인트를 적립하세요.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={profile.checkedInToday}
            onClick={onStreakCheckIn}
            className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-white text-emerald-800 hover:bg-emerald-50 disabled:bg-emerald-800/40 disabled:text-emerald-100 font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            {profile.checkedInToday ? (
              <>
                <Check className="w-4 h-4" />
                <span>오늘 루틴 체크인 완료 (+50P 적립됨)</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>오늘 공강 루틴 체크인 +50P 받기</span>
              </>
            )}
          </button>
        </section>
      </div>

      {/* Semester Summary & Manner Trust */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">이번 학기 활동 결산</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">절약 금액</div>
              <div className="text-base sm:text-lg font-extrabold text-emerald-700 font-mono-num mt-1">
                {profile.savedMoneyKrw.toLocaleString('ko-KR')}원
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">참여 공구</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 font-mono-num mt-1">
                {profile.completedSplits}회
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">누적 포인트</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 font-mono-num mt-1">
                {profile.points.toLocaleString('ko-KR')}P
              </div>
            </div>
          </div>

          {/* Manner Trust Meter */}
          <div className="pt-2">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-bold text-slate-900">매너 신뢰도</span>
              <span className="font-extrabold text-emerald-700 font-mono-num">
                {profile.mannerScore}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${Math.min(100, profile.mannerScore)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              미추홀구 캠퍼스 상위 2% 안심 메이트 등급입니다.
            </p>
          </div>
        </section>

        {/* 4 Badges */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">획득한 캠퍼스 뱃지 4종</h2>
            <span className="text-xs font-semibold text-emerald-700">4 / 4 달성</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CAMPUS_BADGES.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.name}
                  className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5 flex items-center gap-3.5"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{badge.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{badge.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Interactive Settings Menu */}
      <section className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">캠퍼스 연동 및 계정 설정</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {/* Timetable Sync */}
          <div>
            <button
              type="button"
              onClick={() =>
                setOpenDrawer(openDrawer === 'timetable' ? null : 'timetable')
              }
              className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <CalendarClock className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    공강 시간표 동기화
                  </div>
                  <div className="text-xs text-slate-500">
                    등록된 공강 슬롯 {profile.gapSlots.length}개 연동 중
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  openDrawer === 'timetable' ? 'rotate-90' : ''
                }`}
              />
            </button>
            {openDrawer === 'timetable' && (
              <div className="px-5 pb-4 pt-1 space-y-2.5 bg-slate-50/70">
                <div className="flex flex-wrap gap-2">
                  {profile.gapSlots.map((slot) => (
                    <span
                      key={slot}
                      className="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-xs font-medium text-emerald-900"
                    >
                      {slot}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newGapSlot}
                    onChange={(e) => setNewGapSlot(e.target.value)}
                    placeholder="예: 수 10:30 - 12:00 (90분)"
                    className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddGapSlot}
                    className="h-10 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                  >
                    시간 추가
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Keyword Alerts */}
          <div>
            <button
              type="button"
              onClick={() =>
                setOpenDrawer(openDrawer === 'keywords' ? null : 'keywords')
              }
              className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    키워드 알림
                  </div>
                  <div className="text-xs text-slate-500">
                    {profile.keywordAlerts.join(' · ')}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  openDrawer === 'keywords' ? 'rotate-90' : ''
                }`}
              />
            </button>
            {openDrawer === 'keywords' && (
              <div className="px-5 pb-4 pt-1 space-y-2.5 bg-slate-50/70">
                <div className="flex flex-wrap gap-2">
                  {profile.keywordAlerts.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() =>
                        onUpdateProfile({
                          keywordAlerts: profile.keywordAlerts.filter((k) => k !== kw),
                        })
                      }
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:border-rose-300"
                    >
                      {kw} ×
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="알림 받을 품목 입력 (예: 그릭요거트)"
                    className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyword}
                    className="h-10 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                  >
                    키워드 등록
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Escrow Account */}
          <div>
            <button
              type="button"
              onClick={() =>
                setOpenDrawer(openDrawer === 'escrow' ? null : 'escrow')
              }
              className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <Wallet className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    에스크로 계좌
                  </div>
                  <div className="text-xs text-slate-500">
                    토스뱅크 · 정산 대기 6,800원
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  openDrawer === 'escrow' ? 'rotate-90' : ''
                }`}
              />
            </button>
            {openDrawer === 'escrow' && (
              <div className="px-5 pb-4 pt-1 bg-slate-50/70 text-xs text-slate-600 space-y-1">
                <div>연동 정산 계좌: 토스뱅크 1000-****-8921 (김*우)</div>
                <div>에스크로 보호 정책: 픽업 완료 버튼 확인 시 수수료 0원으로 즉시 정산됩니다.</div>
              </div>
            )}
          </div>

          {/* Security Settings */}
          <div>
            <button
              type="button"
              onClick={() =>
                setOpenDrawer(openDrawer === 'security' ? null : 'security')
              }
              className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    보안 설정 및 캠퍼스 인증 관리
                  </div>
                  <div className="text-xs text-slate-500">
                    {profile.email} · 모바일 학생증 연동됨
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  openDrawer === 'security' ? 'rotate-90' : ''
                }`}
              />
            </button>
            {openDrawer === 'security' && (
              <div className="px-5 pb-4 pt-1 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-600">
                  캠퍼스 인증 및 관심사·권역 설정을 다시 진행할 수 있습니다.
                </span>
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-800"
                >
                  온보딩 화면 다시 보기
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
