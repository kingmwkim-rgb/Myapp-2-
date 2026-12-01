import { useState } from 'react';
import {
  Check,
  CreditCard,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';
import type { CampusZone, OnboardingInterest, UserProfile } from '../types';
import { ASSET_IMAGES } from '../data/campusData';
import { SafeImage } from './SafeImage';

interface OnboardingScreenProps {
  profile: UserProfile;
  onComplete: (updates: Partial<UserProfile>) => void;
  onSkip: () => void;
}

const INTEREST_OPTIONS: {
  id: OnboardingInterest;
  subtitle: string;
}[] = [
  {
    id: '공강 틈새 루틴',
    subtitle: '20~60분 공강에 산책·집중·단백질 루틴 함께하기',
  },
  {
    id: '자취 고단백·간편식',
    subtitle: '닭가슴살·그릭요거트·프로틴 대용량 소분 공구',
  },
  {
    id: '소분·절약·나눔',
    subtitle: '코스트코·이마트 대량 생필품 나누고 생활비 절약',
  },
];

const CAMPUS_ZONES: {
  id: CampusZone;
  desc: string;
}[] = [
  { id: '인하대/후문', desc: '정석·학생회관·후문 먹자골목' },
  { id: '인하공전', desc: '본관·7호관·인하공전 정문' },
  { id: '용현동·학익동', desc: '용현시장·SK스카이뷰·자취방' },
  { id: '주안역 자취촌', desc: '주안역 남광장·원룸 밀집권' },
];

export function OnboardingScreen({ profile, onComplete, onSkip }: OnboardingScreenProps) {
  const [selectedInterests, setSelectedInterests] = useState<OnboardingInterest[]>(
    profile.interests.length > 0 ? profile.interests : ['자취 고단백·간편식', '소분·절약·나눔']
  );
  const [selectedZone, setSelectedZone] = useState<CampusZone>(profile.campusZone || '인하대/후문');
  const [email, setEmail] = useState(profile.email || '');
  const [authCodeSent, setAuthCodeSent] = useState(false);
  const [authCode, setAuthCode] = useState('');
  const [emailVerified, setEmailVerified] = useState(profile.emailVerified);
  const [studentIdVerified, setStudentIdVerified] = useState(profile.studentIdVerified);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const toggleInterest = (interest: OnboardingInterest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.length > 1
          ? prev.filter((item) => item !== interest)
          : prev
        : [...prev, interest]
    );
  };

  const handleSendCode = () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.endsWith('@inha.edu') && !trimmed.endsWith('@inhatc.ac.kr')) {
      setAuthNotice('인하대(@inha.edu) 또는 인하공전(@inhatc.ac.kr) 웹메일을 입력해 주세요.');
      return;
    }
    setAuthCodeSent(true);
    setAuthCode('482910');
    setAuthNotice('인증번호 6자리를 웹메일로 발송했습니다. (테스트 코드 자동 입력됨)');
  };

  const handleVerifyCode = () => {
    if (authCode.trim().length < 4) {
      setAuthNotice('인증번호 6자리를 확인해 주세요.');
      return;
    }
    setEmailVerified(true);
    setAuthNotice('미추홀구 캠퍼스 웹메일 인증이 완료되었습니다.');
  };

  const handleToggleStudentCard = () => {
    setStudentIdVerified(true);
    setAuthNotice('모바일 학생증(인하대/인하공전) 신분 확인이 완료되었습니다.');
  };

  const handleStart = () => {
    onComplete({
      interests: selectedInterests,
      campusZone: selectedZone,
      email: email.trim() || profile.email,
      emailVerified,
      studentIdVerified,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* Top utility row */}
        <div className="flex items-center justify-between mb-6 lg:mb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
              공
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">공강메이트</span>
              <span className="ml-2 text-xs font-medium text-emerald-700">미추홀구 캠퍼스 베타</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onSkip}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-600 hover:text-emerald-700 rounded-xl hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0"
          >
            먼저 둘러보기
          </button>
        </div>

        {/* 2-Column Responsive Onboarding Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Hero / Context Column */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-emerald-900 text-white rounded-3xl p-6 sm:p-8 overflow-hidden relative">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/90 text-emerald-100 text-xs font-medium mb-5">
                <MapPin className="w-3.5 h-3.5 text-emerald-300" />
                <span>인천 미추홀구 캠퍼스 베타</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold leading-snug tracking-tight text-balance mb-3">
                공강 30분으로 끝내는
                <br />
                자취 소분 &amp; 고단백 루틴
              </h1>

              <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed mb-6">
                인하대·인하공전 학우들과 대용량 식재료를 1인분씩 나누고, 수업 사이 빈 시간에
                캠퍼스 안에서 바로 픽업하세요.
              </p>

              <div className="rounded-2xl overflow-hidden border border-emerald-700/60 bg-emerald-950/30 mb-6">
                <SafeImage
                  src={ASSET_IMAGES.campusRoutine}
                  alt="미추홀구 캠퍼스 공강 시간 풍경"
                  className="w-full h-44 sm:h-52 object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-emerald-800/80 text-center">
              <div>
                <div className="text-lg font-bold font-mono-num text-emerald-200">128,400원</div>
                <div className="text-xs text-emerald-200/80 mt-0.5">평균 학기 절약</div>
              </div>
              <div>
                <div className="text-lg font-bold font-mono-num text-emerald-200">99.2%</div>
                <div className="text-xs text-emerald-200/80 mt-0.5">안심 거래 매너</div>
              </div>
              <div>
                <div className="text-lg font-bold font-mono-num text-emerald-200">15분</div>
                <div className="text-xs text-emerald-200/80 mt-0.5">캠퍼스 내 픽업</div>
              </div>
            </div>
          </div>

          {/* Right Interactive Setup Column */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Step 1: Interests */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    1. 어떤 공강 메이트 활동에 관심이 있나요?
                  </h2>
                  <span className="text-xs font-medium text-emerald-700">복수 선택</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {INTEREST_OPTIONS.map((item) => {
                    const active = selectedInterests.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleInterest(item.id)}
                        className={`text-left p-3.5 rounded-2xl border transition-all min-h-[44px] ${
                          active
                            ? 'border-emerald-500 bg-emerald-50/70 text-emerald-950'
                            : 'border-slate-200 bg-white hover:border-emerald-300 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-sm font-semibold">{item.id}</span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                              active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-snug">{item.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step 2: Activity Zone */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    2. 주 활동 권역을 선택해 주세요
                  </h2>
                  <span className="text-xs text-slate-500">픽업 매칭 기준</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {CAMPUS_ZONES.map((zone) => {
                    const active = selectedZone === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSelectedZone(zone.id)}
                        className={`text-left p-3.5 rounded-2xl border transition-all min-h-[44px] ${
                          active
                            ? 'border-emerald-500 bg-emerald-50/70 text-emerald-950'
                            : 'border-slate-200 bg-white hover:border-emerald-300 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{zone.id}</span>
                          {active && <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{zone.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step 3: Campus Verification */}
              <section className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                    <h2 className="text-base font-bold text-slate-900">
                      3. 캠퍼스 학생 인증
                    </h2>
                  </div>
                  {(emailVerified || studentIdVerified) && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold whitespace-nowrap">
                      <Check className="w-3.5 h-3.5" />
                      인증 완료
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="학번@inha.edu 웹메일 입력"
                        className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendCode}
                      className="h-11 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      인증코드 발송
                    </button>
                  </div>

                  {authCodeSent && !emailVerified && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={authCode}
                        onChange={(e) => setAuthCode(e.target.value)}
                        placeholder="인증코드 6자리"
                        className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyCode}
                        className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        인증 확인
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleToggleStudentCard}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                        studentIdVerified
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      {studentIdVerified
                        ? '모바일 학생증 인증됨 (인하대)'
                        : '모바일 학생증으로 3초 인증하기'}
                    </button>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>학우 간 안심 에스크로 적용</span>
                    </div>
                  </div>

                  {authNotice && (
                    <p className="text-xs font-medium text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2">
                      {authNotice}
                    </p>
                  )}
                </div>
              </section>
            </div>

            {/* Primary CTA */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {selectedZone} 기준 실시간 공구·루틴 피드로 바로 이동합니다
                </span>
              </div>

              <button
                type="button"
                onClick={handleStart}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 transition-all whitespace-nowrap shrink-0"
              >
                <span>공강메이트 시작하기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
