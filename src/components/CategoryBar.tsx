import React from 'react';
import { BookOpen, Settings, Bot, Share2, Plus, Sparkles } from 'lucide-react';

interface CategoryCounts {
  all: number;
  edm: number;
  cnc: number;
  robot: number;
  auxiliary: number;
}

interface CategoryBarProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onOpenNewModal: () => void;
  counts?: CategoryCounts;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  selectedCategory,
  onSelectCategory,
  onOpenNewModal,
  counts = { all: 0, edm: 0, cnc: 0, robot: 0, auxiliary: 0 },
}) => {
  const categories = [
    { id: 'all', label: `Tất cả (${counts.all})`, icon: Sparkles },
    { id: 'edm', label: `EDM (${counts.edm})`, icon: BookOpen },
    { id: 'cnc', label: `CNC (${counts.cnc})`, icon: Settings },
    { id: 'robot', label: `Robot (${counts.robot})`, icon: Bot },
    { id: 'auxiliary', label: `Hệ thống phụ trợ (${counts.auxiliary})`, icon: Share2 },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 select-none">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#004ac6] text-white shadow-sm'
                  : 'bg-white text-[#565e74] border border-[#dce9ff] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  isActive ? 'text-white stroke-[2.2]' : 'text-[#565e74]'
                }`}
              />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Post Incident Button */}
      <button
        onClick={onOpenNewModal}
        className="px-4 py-2 bg-[#004ac6] hover:bg-[#003ea8] text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-sm transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>Đăng ca sự cố</span>
      </button>
    </div>
  );
};
