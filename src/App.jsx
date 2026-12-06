import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ClosetView from './components/ClosetView';
import CoordiRoomView from './components/CoordiRoomView';
import AddClothesModal from './components/AddClothesModal';
import {
  loadClothes,
  saveClothes,
  resetSampleClothes,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('closet'); // 'closet' | 'coordi'
  const [clothes, setClothes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let mounted = true;
    loadClothes().then((items) => {
      if (mounted) {
        setClothes(items);
        setIsLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3200);
  };

  const handleAddClothes = async (newItem, statusNote) => {
    const updated = [newItem, ...clothes];
    setClothes(updated);
    await saveClothes(updated);
    showToast(
      statusNote
        ? `'${newItem.name}' 저장 완료 · ${statusNote}`
        : `'${newItem.name}' 아이템이 옷장에 추가되었습니다.`
    );
  };

  const handleDeleteClothes = async (id) => {
    const updated = clothes.filter((item) => item.id !== id);
    setClothes(updated);
    await saveClothes(updated);
    showToast('아이템을 삭제했습니다.');
  };

  const handleResetSamples = async () => {
    const samples = await resetSampleClothes();
    setClothes(samples);
    showToast('기본 샘플 옷장으로 복원했습니다.');
  };

  return (
    <div className="min-h-screen bg-neutral-50 pb-24 md:pb-12">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-sm text-neutral-400">
            옷장을 불러오는 중...
          </div>
        ) : activeTab === 'closet' ? (
          <ClosetView
            clothes={clothes}
            onDelete={handleDeleteClothes}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onResetSamples={handleResetSamples}
          />
        ) : (
          <CoordiRoomView clothes={clothes} />
        )}
      </main>

      <AddClothesModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddClothes}
      />

      {/* 하단 알림 토스트 */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg md:bottom-6">
          {toast}
        </div>
      )}
    </div>
  );
}