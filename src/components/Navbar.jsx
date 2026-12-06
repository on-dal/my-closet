import { Shirt, Sparkles, Plus } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'closet', label: '나의 옷장', icon: Shirt },
  { id: 'coordi', label: '코디 룸', icon: Sparkles },
];

export default function Navbar({ activeTab, onTabChange, onOpenAddModal }) {
  return (
    <>
      {/* 상단 헤더 (모바일: 타이틀 + 추가 버튼 / PC: 전체 네비게이션) */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white">
              <Shirt className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-neutral-900">
              My Closet
            </span>
          </div>

          {/* PC 전용 상단 탭 */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-neutral-800 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>옷 추가</span>
          </button>
        </div>
      </header>

      {/* 모바일 전용 하단 고정 탭 바 */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 backdrop-blur-md md:hidden">
        <div className="mx-auto grid h-16 max-w-md grid-cols-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                  isActive ? 'text-neutral-900' : 'text-neutral-400'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : ''}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}