import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ListingRow } from '../lib/supabase';
import { GAP_PICKUP_TIMES, PICKUP_SPOTS } from '../data/campusData';
import { SafeImage } from './SafeImage';

interface ListingDetailScreenProps {
  listing: ListingRow;
  onBack: () => void;
  onReserveEscrow: (
    listing: ListingRow,
    pickupSpot: string,
    pickupTime: string
  ) => void;
}

const PORTION_GUARANTEES = [
  '당일 소분·개별 위생 밀봉 및 라벨링 완료',
  '냉장·실온 권장 보관 온도 준수 상태 확인',
  '유통기한 및 원재료·영양성분 실물 대조 완료',
  '픽업 완료 전까지 안심 에스크로 100% 보호',
];

export function ListingDetailScreen({
  listing,
  onBack,
  onReserveEscrow,
}: ListingDetailScreenProps) {
  const [selectedSpot, setSelectedSpot] = useState(
    listing.campus_zone.includes('인하공전') ? '인하공전 본관 앞' : PICKUP_SPOTS[0]
  );
  const [selectedTime, setSelectedTime] = useState(GAP_PICKUP_TIMES[0]);
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 14 * 60 + 38);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const estimatedRetailPrice =
    listing.price_krw > 0 ? Math.round(listing.price_krw * 1.45 / 100) * 100 : 8500;
  const savedAmount = Math.max(0, estimatedRetailPrice - listing.price_krw);
  const discountPct =
    estimatedRetailPrice > 0
      ? Math.round((savedAmount / estimatedRetailPrice) * 100)
      : 100;

  return (
    <div className="space-y-5 pb-10">
      {/* Top back bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 py-2 -ml-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>마켓피드로 돌아가기</span>
        </button>

        <span className="text-xs font-medium text-slate-500">
          {listing.category} · {listing.campus_zone}
        </span>
      </div>

      {/* Split Item Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Photo, Seller Trust & Hygiene Checklist */}
        <div className="lg:col-span-6 space-y-5 flex flex-col">
          <div className="relative rounded-3xl overflow-hidden border border-slate-200 bg-white">
            <SafeImage
              src={listing.image_url}
              alt={listing.title}
              fallbackLabel={listing.title}
              className="w-full h-72 sm:h-96 object-cover"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow-xs">
                {listing.urgency_badge || '공강픽업'}
              </span>
            </div>
          </div>

          {/* Seller Trust Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 font-bold text-lg flex items-center justify-center shrink-0">
                  {listing.seller_name.slice(0, 1)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {listing.seller_name}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      @inha.edu 인증
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {listing.campus_zone} 활동 · 공구 완료 24회 · 응답 평균 4분
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-xs text-slate-500">매너 신뢰도</div>
                <div className="text-lg font-extrabold text-emerald-700 font-mono-num">
                  99.2%
                </div>
              </div>
            </div>
          </div>

          {/* Portion Guarantee Checklist */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 flex-1">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              소분 상태 보증 체크리스트
            </h2>
            <ul className="space-y-2.5">
              {PORTION_GUARANTEES.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Countdown, Savings, Pickup Selection & Escrow CTA */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            {/* Urgency & Remaining Slots */}
            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-900">
                <Clock className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-semibold">공강 마감까지</span>
                <span className="font-mono-num text-sm font-bold text-emerald-700">
                  {hours}:{mins}:{secs}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <Users className="w-4 h-4 text-emerald-700" />
                <span className="font-mono-num">남은 자리 1 / 3명</span>
              </div>
            </div>

            {/* Title & Price Savings */}
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
                {listing.title}
              </h1>

              <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 line-through font-mono-num">
                    시중 정가 {estimatedRetailPrice.toLocaleString('ko-KR')}원
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-num mt-0.5">
                    {listing.price_krw === 0
                      ? '0원 (무료나눔)'
                      : `${listing.price_krw.toLocaleString('ko-KR')}원`}
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold font-mono-num">
                    <Sparkles className="w-3.5 h-3.5" />
                    {discountPct}% · {savedAmount.toLocaleString('ko-KR')}원 절약
                  </div>
                  <div className="text-xs text-slate-500 mt-1">1인 소분 확정 부담금</div>
                </div>
              </div>
            </div>

            {/* Pickup Spot Picker */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-sm font-bold text-slate-900">
                  캠퍼스 픽업 스팟 선택
                </label>
                <span className="text-xs text-slate-500">공용 공간 안전 거래</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PICKUP_SPOTS.slice(0, 4).map((spot) => {
                  const active = selectedSpot === spot;
                  return (
                    <button
                      key={spot}
                      type="button"
                      onClick={() => setSelectedSpot(spot)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center gap-2 transition-all ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      <MapPin
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{spot}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gap Time Picker */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-sm font-bold text-slate-900">
                  공강 픽업 희망 시간
                </label>
                <span className="text-xs text-emerald-700 font-medium">내 시간표 연동</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GAP_PICKUP_TIMES.map((time) => {
                  const active = selectedTime === time;
                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setSelectedTime(time)}
                      className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Escrow Reservation CTA */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              onClick={() => onReserveEscrow(listing, selectedSpot, selectedTime)}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-base font-bold flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 transition-all"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>
                {listing.price_krw === 0
                  ? '안심 나눔 예약하고 채팅하기'
                  : `${listing.price_krw.toLocaleString('ko-KR')}원 안심 에스크로 예약하기`}
              </span>
            </button>
            <p className="text-xs text-center text-slate-500">
              실물 수령 후 ‘픽업 완료’를 눌러야 판매자에게 정산되는 캠퍼스 에스크로 결제입니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
