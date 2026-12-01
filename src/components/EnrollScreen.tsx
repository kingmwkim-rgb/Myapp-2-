import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  Check,
  Clock,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { NewListingInput } from '../lib/supabase';
import type { CampusZone, UserProfile } from '../types';
import {
  GAP_PICKUP_TIMES,
  PHOTO_PRESETS,
  PICKUP_SPOTS,
} from '../data/campusData';
import { SafeImage } from './SafeImage';

interface EnrollScreenProps {
  profile: UserProfile;
  onSubmitListing: (input: NewListingInput) => Promise<{ ok: boolean; error?: string }>;
  onCancel: () => void;
}

type EnrollMode = '소분·공동구매' | '자취 나눔' | '공강 루틴';

const MODE_TO_CATEGORY: Record<EnrollMode, string> = {
  '소분·공동구매': '소분·공구',
  '자취 나눔': '무료나눔',
  '공강 루틴': '고단백 루틴',
};

const CAMPUS_ZONES: CampusZone[] = [
  '인하대/후문',
  '인하공전',
  '용현동·학익동',
  '주안역 자취촌',
];

const URGENCY_OPTIONS = ['마감임박', '1자리 남음', '오늘픽업', '신규모집'];

export function EnrollScreen({
  profile,
  onSubmitListing,
  onCancel,
}: EnrollScreenProps) {
  const [enrollMode, setEnrollMode] = useState<EnrollMode>('소분·공동구매');
  const [title, setTitle] = useState('');
  const [totalPrice, setTotalPrice] = useState<number>(18000);
  const [splitCount, setSplitCount] = useState<number>(4);
  const [campusZone, setCampusZone] = useState<CampusZone>(profile.campusZone);
  const [pickupSpot, setPickupSpot] = useState<string>(PICKUP_SPOTS[0]);
  const [pickupTime, setPickupTime] = useState<string>(GAP_PICKUP_TIMES[0]);
  const [urgencyBadge, setUrgencyBadge] = useState<string>('마감임박');
  const [imageUrl, setImageUrl] = useState<string>(PHOTO_PRESETS[0].url);
  const [aiCopy, setAiCopy] = useState<string>(
    '오늘 방금 도착한 신선한 대용량 제품을 캠퍼스 공강 시간에 맞춰 1인분씩 깔끔하게 소분해요. 안심 에스크로로 거스름돈 없이 픽업하세요!'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const perPersonPrice = useMemo(() => {
    if (enrollMode === '자취 나눔') return 0;
    if (splitCount <= 0) return totalPrice;
    return Math.round(totalPrice / splitCount);
  }, [enrollMode, totalPrice, splitCount]);

  const handleModeChange = (nextMode: EnrollMode) => {
    setEnrollMode(nextMode);
    if (nextMode === '자취 나눔') {
      setUrgencyBadge('무료나눔');
    } else if (nextMode === '공강 루틴') {
      setUrgencyBadge('오늘픽업');
      setImageUrl(PHOTO_PRESETS[3].url);
    } else {
      setUrgencyBadge('마감임박');
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateAiCopy = () => {
    const cleanTitle = title.trim() || '고단백 자취 소분 묶음';
    if (enrollMode === '자취 나눔') {
      setAiCopy(
        `[${campusZone} 자취 나눔] "${cleanTitle}" 혼자 먹기 많아 인하 학우분께 무료로 나눠요! ${pickupTime} ${pickupSpot}에서 공강 시간에 가볍게 받아가세요.`
      );
      return;
    }
    if (enrollMode === '공강 루틴') {
      setAiCopy(
        `[${campusZone} 틈새 루틴] "${cleanTitle}" 참여 메이트 ${splitCount}명 모집합니다. ${pickupTime} ${pickupSpot} 집결 · 1인 ${perPersonPrice.toLocaleString('ko-KR')}원 부담금으로 루틴 + 식단 한 번에 챙겨요!`
      );
      return;
    }
    setAiCopy(
      `[${campusZone} 공강 소분] "${cleanTitle}" 총 ${totalPrice.toLocaleString('ko-KR')}원 → ${splitCount}명 소분 시 1인 ${perPersonPrice.toLocaleString('ko-KR')}원! 당일 개별 밀봉 후 ${pickupTime} ${pickupSpot}에서 바로 전달해 드려요.`
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('모집 제목을 입력해 주세요. (예: 수비드 닭가슴살 12팩 4인 소분)');
      return;
    }

    setIsSubmitting(true);
    const result = await onSubmitListing({
      title: title.trim(),
      price_krw: perPersonPrice,
      category: MODE_TO_CATEGORY[enrollMode],
      seller_name: profile.nickname,
      campus_zone: campusZone,
      urgency_badge: enrollMode === '자취 나눔' ? '무료나눔' : urgencyBadge,
      image_url: imageUrl,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error || '등록 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            캠퍼스 메이트 모집하기
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            등록한 글은 미추홀구 캠퍼스 마켓플레이스 피드에 실시간으로 반영됩니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          취소
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-200/70 rounded-2xl mb-6">
        {(['소분·공동구매', '자취 나눔', '공강 루틴'] as EnrollMode[]).map((tab) => {
          const active = enrollMode === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => handleModeChange(tab)}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                active
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Photo & Copy Preview */}
        <div className="lg:col-span-5 space-y-5">
          {/* Photo Registration */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>사진 등록</span>
              </h2>
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>내 사진 업로드</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 h-48 bg-slate-100">
              <SafeImage
                src={imageUrl}
                alt="모집 상품 미리보기"
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">
                캠퍼스 기본 대표 사진 선택
              </div>
              <div className="grid grid-cols-4 gap-2">
                {PHOTO_PRESETS.map((preset) => {
                  const selected = imageUrl === preset.url;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`relative rounded-xl overflow-hidden border-2 h-14 transition-all ${
                        selected ? 'border-emerald-600' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                      title={preset.label}
                    >
                      <SafeImage
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                      {selected && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* AI Copy Preview Card */}
          <div className="bg-emerald-50/70 rounded-3xl border border-emerald-200/80 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-950">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>AI 자동 완성 카피 미리보기</span>
              </div>
              <button
                type="button"
                onClick={handleGenerateAiCopy}
                className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 hover:border-emerald-400 text-emerald-800 text-xs font-semibold transition-colors"
              >
                카피 자동 생성
              </button>
            </div>
            <textarea
              value={aiCopy}
              onChange={(e) => setAiCopy(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-emerald-200/80 bg-white p-3 text-xs sm:text-sm text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
        </div>

        {/* Right Column: Title, Auto Split Calc, Zone & Spot, Submit */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="listing-title" className="block text-sm font-bold text-slate-900 mb-2">
              모집 제목
            </label>
            <input
              id="listing-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                enrollMode === '자취 나눔'
                  ? '예: 유통기한 넉넉한 그릭요거트 2개 나눔해요'
                  : enrollMode === '공강 루틴'
                  ? '예: 목요일 오후 인경호 30분 걷기 + 프로틴 메이트'
                  : '예: 수비드 닭가슴살 12팩 4인 소분 공구'
              }
              className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          {/* Automatic Split Calculator */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                1인 부담금 자동 계산
              </span>
              <span className="text-xs text-slate-500 font-mono-num">
                결제 총액 ÷ 모집 인원
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  결제 총액 (원)
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  disabled={enrollMode === '자취 나눔'}
                  value={enrollMode === '자취 나눔' ? 0 : totalPrice}
                  onChange={(e) => setTotalPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-bold font-mono-num text-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  모집 인원 (본인 포함)
                </label>
                <div className="h-11 px-2 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSplitCount((c) => Math.max(2, c - 1))}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600"
                    aria-label="인원 감소"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold font-mono-num text-slate-900">
                    {splitCount}명
                  </span>
                  <button
                    type="button"
                    onClick={() => setSplitCount((c) => Math.min(10, c + 1))}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600"
                    aria-label="인원 증가"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">
                확정 1인 부담금 (DB 저장 금액)
              </span>
              <span className="text-xl font-extrabold text-emerald-700 font-mono-num">
                {perPersonPrice === 0
                  ? '0원 (무료나눔)'
                  : `${perPersonPrice.toLocaleString('ko-KR')}원`}
              </span>
            </div>
          </div>

          {/* Campus Zone & Urgency Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                활동 권역
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CAMPUS_ZONES.map((zone) => {
                  const active = campusZone === zone;
                  return (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setCampusZone(zone)}
                      className={`min-h-[42px] px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors truncate ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
                      }`}
                    >
                      {zone}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                상태 뱃지
              </label>
              <div className="grid grid-cols-2 gap-2">
                {URGENCY_OPTIONS.map((badge) => {
                  const active = urgencyBadge === badge;
                  return (
                    <button
                      key={badge}
                      type="button"
                      disabled={enrollMode === '자취 나눔'}
                      onClick={() => setUrgencyBadge(badge)}
                      className={`min-h-[42px] px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 disabled:opacity-50'
                      }`}
                    >
                      {badge}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pickup Spot & Gap Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>픽업 스팟</span>
              </label>
              <select
                value={pickupSpot}
                onChange={(e) => setPickupSpot(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800"
              >
                {PICKUP_SPOTS.map((spot) => (
                  <option key={spot} value={spot}>
                    {spot}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>희망 공강 시간</span>
              </label>
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800"
              >
                {GAP_PICKUP_TIMES.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMessage && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
              {errorMessage}
            </div>
          )}

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-base font-bold flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>캠퍼스 피드에 저장 중...</span>
              </>
            ) : (
              <span>
                {enrollMode} 등록하기 (즉시 피드 반영)
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
