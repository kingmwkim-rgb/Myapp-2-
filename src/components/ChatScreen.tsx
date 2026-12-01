import { useState, type FormEvent } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  MapPin,
  Send,
  ShieldAlert,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import type { ActiveDealChat } from '../types';
import { ASSET_IMAGES } from '../data/campusData';
import { SafeImage } from './SafeImage';

interface ChatScreenProps {
  chats: ActiveDealChat[];
  activeChatId: string;
  onSelectChat: (chatId: string) => void;
  onSendMessage: (chatId: string, text: string) => void;
  onToggleReminder: (chatId: string) => void;
  onCompletePickup: (chatId: string) => void;
}

const QUICK_GAP_CHIPS = [
  '13:30 후문 CU 앞 가능해요',
  '학생회관 1층에서 뵐게요',
  '방금 강의실 나와서 출발했어요!',
  '에스크로 결제 확인 부탁드려요',
];

export function ChatScreen({
  chats,
  activeChatId,
  onSelectChat,
  onSendMessage,
  onToggleReminder,
  onCompletePickup,
}: ChatScreenProps) {
  const [draft, setDraft] = useState('');
  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];

  if (!activeChat) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
        <p className="text-base font-bold text-slate-900">진행 중인 공강 거래 채팅이 없어요</p>
        <p className="text-sm text-slate-500 mt-1">
          마켓플레이스에서 원하는 소분 상품을 예약하면 즉시 채팅방이 열립니다.
        </p>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(activeChat.id, draft.trim());
    setDraft('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pb-8">
      {/* Left Thread Switcher (Desktop sidebar / Mobile horizontal list) */}
      <aside className="lg:col-span-4 space-y-3">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h1 className="text-base font-bold text-slate-900">공강 거래 채팅</h1>
            <span className="text-xs font-mono-num text-emerald-700 font-semibold">
              {chats.length}건 진행
            </span>
          </div>

          <div className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar">
            {chats.map((chat) => {
              const active = chat.id === activeChat.id;
              const lastMsg = chat.messages[chat.messages.length - 1];
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onSelectChat(chat.id)}
                  className={`min-w-[230px] lg:min-w-0 w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                    active
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : 'border-slate-100 bg-slate-50/50 hover:border-emerald-200'
                  }`}
                >
                  <SafeImage
                    src={chat.imageUrl}
                    alt={chat.listingTitle}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {chat.partnerName}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                          chat.escrowStatus === '픽업완료'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {chat.escrowStatus}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lastMsg?.text || chat.listingTitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Confirmed Pickup Map & Action Card (Shown in sidebar on lg, inline below on mobile) */}
        <div className="hidden lg:block bg-white rounded-3xl border border-slate-200/90 overflow-hidden">
          <PickupMapCard
            chat={activeChat}
            onToggleReminder={() => onToggleReminder(activeChat.id)}
            onCompletePickup={() => onCompletePickup(activeChat.id)}
          />
        </div>
      </aside>

      {/* Main Conversation Column */}
      <section className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 flex flex-col overflow-hidden min-h-[580px]">
        {/* Partner Trust Header & Item Summary */}
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center">
                {activeChat.partnerName.slice(0, 1)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-slate-900">
                    {activeChat.partnerName}
                  </span>
                  {activeChat.partnerVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      @inha.edu 인증
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 font-mono-num">
                  매너 신뢰도 {activeChat.partnerManner}%
                </div>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold ${
                activeChat.escrowStatus === '픽업완료'
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {activeChat.escrowStatus === '픽업완료' ? '정산 및 픽업 완료' : '에스크로 보관 중'}
            </span>
          </div>

          {/* Item Summary Row */}
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src={activeChat.imageUrl}
                alt={activeChat.listingTitle}
                className="w-12 h-12 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {activeChat.listingTitle}
                </div>
                <div className="text-xs text-slate-500 font-mono-num mt-0.5">
                  {activeChat.priceKrw === 0
                    ? '무료나눔'
                    : `${activeChat.priceKrw.toLocaleString('ko-KR')}원`}
                  {' · '}
                  {activeChat.pickupSpot}
                </div>
              </div>
            </div>
          </div>

          {/* Safety Guideline */}
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
            <ShieldAlert className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              안심 수칙: 캠퍼스 내 밝은 공용 공간에서 대면 확인 후 ‘픽업 완료’를 눌러 정산을
              완료해 주세요.
            </span>
          </div>
        </div>

        {/* Mobile Pickup Map Card */}
        <div className="lg:hidden border-b border-slate-100">
          <PickupMapCard
            chat={activeChat}
            onToggleReminder={() => onToggleReminder(activeChat.id)}
            onCompletePickup={() => onCompletePickup(activeChat.id)}
          />
        </div>

        {/* Chat Messages Feed */}
        <div className="flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[380px] bg-slate-50/40">
          {activeChat.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium text-center">
                    {msg.text}
                  </span>
                </div>
              );
            }

            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                {!isMe && (
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0">
                    {activeChat.partnerName.slice(0, 1)}
                  </div>
                )}
                {isMe && (
                  <span className="text-[11px] text-slate-400 font-mono-num">
                    {msg.timestamp}
                  </span>
                )}
                <div
                  className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? 'bg-emerald-600 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                {!isMe && (
                  <span className="text-[11px] text-slate-400 font-mono-num">
                    {msg.timestamp}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Chips & Message Composer */}
        <div className="p-4 border-t border-slate-100 bg-white space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {QUICK_GAP_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSendMessage(activeChat.id, chip)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="공강 픽업 약속 메시지를 입력하세요..."
              className="flex-1 h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>전송</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

function PickupMapCard({
  chat,
  onToggleReminder,
  onCompletePickup,
}: {
  chat: ActiveDealChat;
  onToggleReminder: () => void;
  onCompletePickup: () => void;
}) {
  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-emerald-700">확정된 픽업 약속</span>
        <span className="text-xs text-slate-500 font-mono-num flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-emerald-600" />
          {chat.pickupTime}
        </span>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-32">
        <SafeImage
          src={ASSET_IMAGES.campusMap}
          alt="캠퍼스 픽업 스팟 지도"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 via-slate-900/35 to-transparent p-3 flex items-center gap-1.5 text-white">
          <MapPin className="w-4 h-4 text-emerald-300 shrink-0" />
          <span className="text-xs font-semibold truncate">{chat.pickupSpot}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleReminder}
          className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
            chat.reminderEnabled
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
              : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
          }`}
        >
          {chat.reminderEnabled ? (
            <BellRing className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Bell className="w-3.5 h-3.5" />
          )}
          <span>{chat.reminderEnabled ? '10분 전 알림 ON' : '10분 전 알림'}</span>
        </button>

        <button
          type="button"
          disabled={chat.escrowStatus === '픽업완료'}
          onClick={onCompletePickup}
          className="min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{chat.escrowStatus === '픽업완료' ? '픽업 완료됨' : '픽업 완료'}</span>
        </button>
      </div>
    </div>
  );
}
