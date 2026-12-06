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
  const [activeTab, setActiveTab] = useState('closet');
  const [clothes, setClothes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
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

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveClothes = async (savedItem, isEdit, statusNote) => {
    const updated = isEdit
      ? clothes.map((item) => (item.id === savedItem.id ? savedItem : item))
      : [savedItem, ...clothes];

    setClothes(updated);
    await saveClothes(updated);

    const displayName = savedItem.brand
      ? `[${savedItem.brand}] ${savedItem.name}`
      : savedItem.name;

    if (isEdit) {
      showToast(`'${displayName}' 정보를 수정했습니다.`);
    } else {
      showToast(
        statusNote
          ? `'${displayName}' 저장 완료 · ${statusNote}`
          : `'${displayName}' (${savedItem.color}·${savedItem.fit}) 추가됨`
      );
    }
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
        onOpenAddModal={handleOpenAddModal}
      />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-sm text-neutral-400">
            옷장을 불러오는 중...
          </div>
        ) : activeTab === 'closet' ? (
          <ClosetView
            clothes={clothes}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteClothes}
            onOpenAddModal={handleOpenAddModal}
            onResetSamples={handleResetSamples}
          />
        ) : (
          <CoordiRoomView clothes={clothes} />
        )}
      </main>

      <AddClothesModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveClothes}
        editingItem={editingItem}
      />

      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg md:bottom-6">
          {toast}
        </div>
      )}
    </div>
  );
}
