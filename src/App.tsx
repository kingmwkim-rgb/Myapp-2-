import { useCallback, useEffect, useState } from 'react';
import {
  Home,
  MessageCircle,
  Plus,
  Sparkles,
  User,
} from 'lucide-react';
import {
  fetchListings,
  insertListing,
  supabase,
  type ListingRow,
  type NewListingInput,
} from './lib/supabase';
import type { ActiveDealChat, MainTab, RoutineCard, UserProfile } from './types';
import {
  DEFAULT_USER_PROFILE,
  FALLBACK_STARTER_LISTINGS,
  INITIAL_CHATS,
  INITIAL_ROUTINES,
} from './data/campusData';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeMarketplaceScreen } from './components/HomeMarketplaceScreen';
import { ListingDetailScreen } from './components/ListingDetailScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { ChatScreen } from './components/ChatScreen';
import { MyInhaScreen } from './components/MyInhaScreen';

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    try {
      return localStorage.getItem('gonggang_onboarded') !== 'true';
    } catch {
      return true;
    }
  });

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedListing, setSelectedListing] = useState<ListingRow | null>(null);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [listings, setListings] = useState<ListingRow[]>(FALLBACK_STARTER_LISTINGS);
  const [isLoadingListings, setIsLoadingListings] = useState<boolean>(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [recentNotice, setRecentNotice] = useState<string | null>(null);

  const [routines, setRoutines] = useState<RoutineCard[]>(INITIAL_ROUTINES);
  const [chats, setChats] = useState<ActiveDealChat[]>(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = useState<string>(INITIAL_CHATS[0].id);

  const loadListings = useCallback(async () => {
    setIsLoadingListings(true);
    const { data, error } = await fetchListings();
    if (error) {
      setSyncError(error);
      setIsLoadingListings(false);
      return;
    }

    setSyncError(null);
    if (data.length > 0) {
      setListings(data);
    } else {
      setListings(FALLBACK_STARTER_LISTINGS);
    }
    setIsLoadingListings(false);
  }, []);

  useEffect(() => {
    loadListings();

    const channel = supabase
      .channel('public:listings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        () => {
          loadListings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadListings]);

  const showToastNotice = (message: string) => {
    setRecentNotice(message);
    window.setTimeout(() => {
      setRecentNotice((current) => (current === message ? null : current));
    }, 4500);
  };

  const handleCompleteOnboarding = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    setShowOnboarding(false);
    try {
      localStorage.setItem('gonggang_onboarded', 'true');
    } catch {
      // Ignore storage errors in restricted iframes
    }
    setActiveTab('home');
    setSelectedListing(null);
  };

  const handleSkipOnboarding = () => {
    setShowOnboarding(false);
    try {
      localStorage.setItem('gonggang_onboarded', 'true');
    } catch {
      // Ignore storage errors in restricted iframes
    }
  };

  const handleTabChange = (tab: MainTab) => {
    setSelectedListing(null);
    setActiveTab(tab);
  };

  const handleCreateListing = async (
    input: NewListingInput
  ): Promise<{ ok: boolean; error?: string }> => {
    const { data, error } = await insertListing(input);
    if (error) {
      return { ok: false, error };
    }

    if (data) {
      setListings((prev) => {
        const withoutStarters = prev.filter((item) => !item.id.startsWith('starter-'));
        const deduped = withoutStarters.filter((item) => item.id !== data.id);
        return [data, ...deduped];
      });
    }

    await loadListings();
    setSelectedListing(null);
    setActiveTab('home');
    showToastNotice(`"${input.title}" 모집글이 미추홀구 캠퍼스 피드에 등록되었습니다!`);
    return { ok: true };
  };

  const handleToggleRoutineJoin = (routineId: string) => {
    setRoutines((prev) =>
      prev.map((item) => {
        if (item.id !== routineId) return item;
        const nextJoined = !item.joined;
        if (nextJoined) {
          showToastNotice(`"${item.title}" 공강 루틴에 참여했습니다!`);
        }
        return {
          ...item,
          joined: nextJoined,
          participants: nextJoined
            ? Math.min(item.maxParticipants, item.participants + 1)
            : Math.max(1, item.participants - 1),
        };
      })
    );
  };

  const handleReserveEscrow = (
    listing: ListingRow,
    pickupSpot: string,
    pickupTime: string
  ) => {
    const existing = chats.find((c) => c.listingId === listing.id);
    if (existing) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === existing.id ? { ...c, pickupSpot, pickupTime } : c
        )
      );
      setActiveChatId(existing.id);
      setSelectedListing(null);
      setActiveTab('chat');
      return;
    }

    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const newChat: ActiveDealChat = {
      id: `chat-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      priceKrw: listing.price_krw,
      imageUrl: listing.image_url,
      partnerName: listing.seller_name,
      partnerVerified: true,
      partnerManner: 99.2,
      pickupSpot,
      pickupTime,
      escrowStatus: '보관중',
      reminderEnabled: true,
      messages: [
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          text:
            listing.price_krw === 0
              ? `무료나눔 예약이 확정되었습니다. (${pickupSpot} · ${pickupTime})`
              : `안심 에스크로 ${listing.price_krw.toLocaleString('ko-KR')}원이 보관되었습니다. (${pickupSpot} · ${pickupTime})`,
          timestamp: nowTime,
        },
        {
          id: `partner-${Date.now() + 1}`,
          sender: 'partner',
          text: `안녕하세요! ${pickupTime}에 ${pickupSpot}에서 뵙겠습니다. 도착하시면 채팅 주세요 :)`,
          timestamp: nowTime,
        },
      ],
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setSelectedListing(null);
    setActiveTab('chat');
  };

  const handleSendMessage = (chatId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  id: `me-${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: nowTime,
                },
              ],
            }
          : chat
      )
    );
  };

  const handleToggleReminder = (chatId: string) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, reminderEnabled: !chat.reminderEnabled }
          : chat
      )
    );
  };

  const handleCompletePickup = (chatId: string) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== chatId || chat.escrowStatus === '픽업완료') return chat;
        return {
          ...chat,
          escrowStatus: '픽업완료',
          messages: [
            ...chat.messages,
            {
              id: `done-${Date.now()}`,
              sender: 'system',
              text: '픽업이 완료되어 에스크로 정산이 정상 처리되었습니다. (+30P 적립)',
              timestamp: nowTime,
            },
          ],
        };
      })
    );

    setProfile((prev) => ({
      ...prev,
      completedSplits: prev.completedSplits + 1,
      points: prev.points + 30,
      savedMoneyKrw: prev.savedMoneyKrw + 3500,
    }));
  };

  const handleStreakCheckIn = () => {
    if (profile.checkedInToday) return;
    setProfile((prev) => ({
      ...prev,
      checkedInToday: true,
      streakDays: prev.streakDays + 1,
      points: prev.points + 50,
    }));
  };

  if (showOnboarding) {
    return (
      <OnboardingScreen
        profile={profile}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Desktop 3-Zone Top Bar (strictly single-row, 3 zones) */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => handleTabChange('home')}
            className="text-lg font-extrabold tracking-tight text-emerald-700 whitespace-nowrap shrink-0"
          >
            공강메이트
          </button>

          {/* Zone 2: Desktop Single-line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold">
            <button
              type="button"
              onClick={() => handleTabChange('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'home' && !selectedListing
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              홈
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('routine')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'routine' && !selectedListing
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              루틴·공구
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('chat')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'chat' && !selectedListing
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              채팅
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('my')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'my' && !selectedListing
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              마이
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleTabChange('enroll')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>모집하기</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:pb-10">
        {selectedListing ? (
          <ListingDetailScreen
            listing={selectedListing}
            onBack={() => setSelectedListing(null)}
            onReserveEscrow={handleReserveEscrow}
          />
        ) : activeTab === 'home' || activeTab === 'routine' ? (
          <HomeMarketplaceScreen
            mode={activeTab}
            profile={profile}
            listings={listings}
            routines={routines}
            isLoading={isLoadingListings}
            syncError={syncError}
            onRefresh={loadListings}
            onSelectListing={(item) => setSelectedListing(item)}
            onToggleRoutineJoin={handleToggleRoutineJoin}
            onOpenEnroll={() => handleTabChange('enroll')}
            recentNotice={recentNotice}
          />
        ) : activeTab === 'enroll' ? (
          <EnrollScreen
            profile={profile}
            onSubmitListing={handleCreateListing}
            onCancel={() => handleTabChange('home')}
          />
        ) : activeTab === 'chat' ? (
          <ChatScreen
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onSendMessage={handleSendMessage}
            onToggleReminder={handleToggleReminder}
            onCompletePickup={handleCompletePickup}
          />
        ) : (
          <MyInhaScreen
            profile={profile}
            onStreakCheckIn={handleStreakCheckIn}
            onUpdateProfile={(updates) =>
              setProfile((prev) => ({ ...prev, ...updates }))
            }
            onOpenOnboarding={() => setShowOnboarding(true)}
          />
        )}
      </main>

      {/* Mobile 5-Tab Bottom Navigation: 홈, 루틴·공구, +, 채팅, 마이 */}
      <nav
        aria-label="하단 주 메뉴"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center px-1"
      >
        <button
          type="button"
          onClick={() => handleTabChange('home')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeTab === 'home' && !selectedListing
              ? 'text-emerald-700'
              : 'text-slate-500'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>홈</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('routine')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeTab === 'routine' && !selectedListing
              ? 'text-emerald-700'
              : 'text-slate-500'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span>루틴·공구</span>
        </button>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => handleTabChange('enroll')}
            aria-label="새 모집글 작성"
            className="w-12 h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm shadow-emerald-600/25 active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleTabChange('chat')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors relative ${
            activeTab === 'chat' && !selectedListing
              ? 'text-emerald-700'
              : 'text-slate-500'
          }`}
        >
          <MessageCircle className="w-5 h-5" />
          <span>채팅</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('my')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeTab === 'my' && !selectedListing
              ? 'text-emerald-700'
              : 'text-slate-500'
          }`}
        >
          <User className="w-5 h-5" />
          <span>마이</span>
        </button>
      </nav>
    </div>
  );
}
