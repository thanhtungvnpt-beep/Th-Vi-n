import React, { useState, useMemo } from 'react';
import {
  Lightbulb,
  CheckCircle2,
  BarChart3,
  Sparkles,
  Cog,
  Target,
  Clock,
  Coins,
  ShieldCheck,
  Grid,
  Plus,
  Filter,
  Search,
  RotateCcw,
  ChevronDown,
  Home,
  ChevronRight,
  Star,
  Monitor,
  Building,
  Calendar,
  Eye,
  ThumbsUp,
  MessageSquare,
  ArrowRight,
  Download,
  Users,
  Check,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ImprovementItem } from '../../types';

interface ImprovementModuleProps {
  improvements: ImprovementItem[];
  selectedId: string;
  onSelect: (item: ImprovementItem) => void;
  onOpenNewModal: () => void;
  searchQuery?: string;
}

export const ImprovementModule: React.FC<ImprovementModuleProps> = ({
  improvements,
  selectedId,
  onSelect,
  onOpenNewModal,
  searchQuery = '',
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [keyword, setKeyword] = useState('');
  const [factory, setFactory] = useState('Tất cả');
  const [vendor, setVendor] = useState('Tất cả');
  const [line, setLine] = useState('Tất cả');
  const [deviceType, setDeviceType] = useState('Tất cả');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'likes'>('newest');

  const stats = useMemo(() => {
    return {
      total: improvements.length,
      applied: improvements.filter((i) => i.status === 'applied').length,
      pending: improvements.filter((i) => i.status === 'pending').length,
      inProgress: improvements.filter((i) => i.status === 'in_progress').length,
      draft: improvements.filter((i) => i.status === 'draft').length,
      verified: improvements.filter((i) => Boolean(i.quantitativeResults)).length,
      featured: improvements.filter((i) => i.likes >= 50).length,
      byCat: {
        optimize: improvements.filter((i) => i.category === 'optimize').length,
        reduce_ng: improvements.filter((i) => i.category === 'reduce_ng').length,
        reduce_downtime: improvements.filter((i) => i.category === 'reduce_downtime').length,
        cost: improvements.filter((i) => i.category === 'cost').length,
        safety: improvements.filter((i) => i.category === 'safety').length,
        other: improvements.filter((i) => i.category === 'other').length,
      },
    };
  }, [improvements]);

  const filteredImprovements = useMemo(() => {
    const combinedQuery = (keyword.trim() || searchQuery.trim()).toLowerCase();
    const list = improvements.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (factory !== 'Tất cả' && item.factory !== factory) return false;
      if (vendor !== 'Tất cả' && item.vendor !== vendor) return false;
      if (line !== 'Tất cả' && item.line !== line) return false;
      if (deviceType !== 'Tất cả' && !item.machineCode.toUpperCase().includes(deviceType.toUpperCase())) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (combinedQuery) {
        const matches =
          item.title.toLowerCase().includes(combinedQuery) ||
          item.machineCode.toLowerCase().includes(combinedQuery) ||
          item.vendor.toLowerCase().includes(combinedQuery) ||
          item.line.toLowerCase().includes(combinedQuery) ||
          item.factory.toLowerCase().includes(combinedQuery);
        if (!matches) return false;
      }
      return true;
    });

    if (sortBy === 'likes') {
      return [...list].sort((a, b) => b.likes - a.likes);
    }
    return list;
  }, [improvements, selectedCategory, factory, vendor, line, deviceType, statusFilter, keyword, searchQuery, sortBy]);

  const currentItem =
    filteredImprovements.find((i) => i.id === selectedId) ||
    filteredImprovements[0];

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setKeyword('');
    setFactory('Tất cả');
    setVendor('Tất cả');
    setLine('Tất cả');
    setDeviceType('Tất cả');
    setStatusFilter('all');
  };

  const categories = [
    { id: 'all', label: `Tất cả (${stats.total})`, icon: Sparkles },
    { id: 'optimize', label: `Tối ưu vận hành (${stats.byCat.optimize})`, icon: Cog },
    { id: 'reduce_ng', label: `Giảm lỗi NG (${stats.byCat.reduce_ng})`, icon: Target },
    { id: 'reduce_downtime', label: `Giảm dừng máy (${stats.byCat.reduce_downtime})`, icon: Clock },
    { id: 'cost', label: `Tiết kiệm chi phí (${stats.byCat.cost})`, icon: Coins },
    { id: 'safety', label: `An toàn (${stats.byCat.safety})`, icon: ShieldCheck },
    { id: 'other', label: `Khác (${stats.byCat.other})`, icon: Grid },
  ];

  return (
    <div className="space-y-3.5 select-none">
      {/* 1. Header Banner (Light Editorial) */}
      <div className="rounded-2xl bg-[#eff4ff] border border-[#dce9ff] p-5 text-[#0b1c30]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-[440px]">
            <h1 className="text-2xl font-bold tracking-tight text-[#0b1c30]">
              Cải tiến kỹ thuật
            </h1>
            <p className="text-[#565e74] text-xs font-normal mt-1.5 leading-relaxed">
              Sáng kiến • Giải pháp • Hiệu quả thực tế • Lan tỏa kinh nghiệm
            </p>
          </div>

          {/* 4 Stat KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-[400px]">
            {/* Stat 1: Cải tiến */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mb-1">
                <Lightbulb className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#0b1c30] tracking-tight leading-none mt-0.5">
                {stats.total}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Cải tiến
              </div>
            </div>

            {/* Stat 2: Đã áp dụng */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 tracking-tight leading-none mt-0.5">
                {stats.applied}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Đã áp dụng
              </div>
            </div>

            {/* Stat 3: Đã xác nhận hiệu quả */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mb-1">
                <BarChart3 className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#004ac6] tracking-tight leading-none mt-0.5">
                {stats.verified}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Có định lượng KPI
              </div>
            </div>

            {/* Stat 4: Cải tiến nổi bật */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-1">
                <Sparkles className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-amber-700 tracking-tight leading-none mt-0.5">
                {stats.featured}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Cải tiến nổi bật
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Category Filter Pills Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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

        <button
          onClick={onOpenNewModal}
          className="px-4 py-2 bg-[#004ac6] hover:bg-[#003ea8] text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Đăng cải tiến</span>
        </button>
      </div>

      {/* 3. 4-Column Grid: Filter, List, Detail, Right Widgets */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Col 1: Bộ lọc tìm kiếm */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-3.5 select-none">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-bold text-slate-900 text-sm tracking-tight">
                Bộ lọc tìm kiếm
              </h3>
              <div className="w-6 h-6 rounded-lg bg-blue-50 text-[#1864f3] flex items-center justify-center">
                <Filter className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
            </div>

            {/* Từ khóa */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Từ khóa</label>
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Nhập từ khóa..."
                  className="w-full h-8 bg-slate-50 border border-slate-200 focus:border-blue-500 text-slate-800 placeholder-slate-400 text-xs pl-8 pr-2.5 rounded-lg outline-none"
                />
              </div>
            </div>

            {/* Nhà máy */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Nhà máy</label>
              <div className="relative">
                <select
                  value={factory}
                  onChange={(e) => setFactory(e.target.value)}
                  className="w-full h-8 bg-slate-50 border border-slate-200 focus:border-blue-500 text-slate-800 text-xs px-2.5 rounded-lg outline-none appearance-none pr-7 cursor-pointer"
                >
                  <option value="Tất cả">Tất cả</option>
                  <option value="Factory 1">Factory 1</option>
                  <option value="Factory 2">Factory 2</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Vendor/Hãng */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Vendor/Hãng</label>
              <div className="relative">
                <select
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className="w-full h-8 bg-slate-50 border border-slate-200 focus:border-blue-500 text-slate-800 text-xs px-2.5 rounded-lg outline-none appearance-none pr-7 cursor-pointer"
                >
                  <option value="Tất cả">Tất cả</option>
                  <option value="Mitsubishi">Mitsubishi</option>
                  <option value="Makino">Makino</option>
                  <option value="Okuma">Okuma</option>
                  <option value="Sodick">Sodick</option>
                  <option value="Fanuc">Fanuc</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Line */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Line</label>
              <div className="relative">
                <select
                  value={line}
                  onChange={(e) => setLine(e.target.value)}
                  className="w-full h-8 bg-slate-50 border border-slate-200 focus:border-blue-500 text-slate-800 text-xs px-2.5 rounded-lg outline-none appearance-none pr-7 cursor-pointer"
                >
                  <option value="Tất cả">Tất cả</option>
                  <option value="Line A">Line A</option>
                  <option value="Line B">Line B</option>
                  <option value="Line C">Line C</option>
                  <option value="Xưởng M&E">Xưởng M&E</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Loại thiết bị */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Loại thiết bị</label>
              <div className="relative">
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="w-full h-8 bg-slate-50 border border-slate-200 focus:border-blue-500 text-slate-800 text-xs px-2.5 rounded-lg outline-none appearance-none pr-7 cursor-pointer"
                >
                  <option value="Tất cả">Tất cả</option>
                  <option value="EDM">Máy xung / Cắt dây EDM</option>
                  <option value="CNC">Máy phay / tiện CNC</option>
                  <option value="Robot">Robot tự động</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Thời gian áp dụng */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Thời gian áp dụng</label>
              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Từ ngày — Đến ngày</span>
              </div>
            </div>

            {/* Trạng thái */}
            <div className="space-y-2 pt-1">
              <label className="text-[11px] font-semibold text-slate-700">Trạng thái</label>
              <div className="space-y-1.5 text-xs">
                {[
                  { id: 'all', label: `Tất cả (${stats.total})` },
                  { id: 'applied', label: `Đã áp dụng (${stats.applied})` },
                  { id: 'pending', label: `Chờ duyệt (${stats.pending})` },
                  { id: 'in_progress', label: `Đang triển khai (${stats.inProgress})` },
                  { id: 'draft', label: `Lưu nháp (${stats.draft})` },
                ].map((st) => {
                  const active = statusFilter === st.id;
                  return (
                    <button
                      type="button"
                      key={st.id}
                      onClick={() => setStatusFilter(st.id)}
                      className="w-full flex items-center gap-2 cursor-pointer text-left"
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center text-[10px] border ${
                          active
                            ? 'bg-[#10b981] border-[#10b981] text-white'
                            : 'bg-white border-slate-300'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className={active ? 'font-medium text-slate-900' : 'text-slate-600'}>
                        {st.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full h-8 bg-white hover:bg-[#eff4ff] text-[#004ac6] font-semibold text-xs rounded-xl border border-[#dce9ff] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại bộ lọc</span>
              </button>
            </div>
          </div>
        </div>

        {/* Col 2: Danh sách cải tiến */}
        <div className="xl:col-span-2 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-bold text-xs text-[#0b1c30] tracking-tight tabular-nums">
              {filteredImprovements.length} cải tiến
            </span>
            <button
              onClick={() => setSortBy((prev) => (prev === 'newest' ? 'likes' : 'newest'))}
              className="flex items-center gap-1.5 text-xs font-medium text-[#565e74] bg-white border border-[#dce9ff] rounded-lg px-2 py-1 shadow-2xs cursor-pointer"
            >
              <span>{sortBy === 'newest' ? 'Mới nhất' : 'Nhiều hữu ích'}</span>
              <ChevronDown className="w-3 h-3 text-[#565e74]" />
            </button>
          </div>

          <div className="space-y-2">
            {filteredImprovements.length === 0 ? (
              <div className="p-6 bg-white border border-[#dce9ff] rounded-xl text-center text-xs text-[#565e74]">
                Không tìm thấy cải tiến phù hợp.
              </div>
            ) : (
              filteredImprovements.map((item) => {
                const isSelected = item.id === currentItem?.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => onSelect(item)}
                    className={`p-2.5 rounded-xl transition-all duration-150 cursor-pointer flex gap-2.5 relative ${
                      isSelected
                        ? 'bg-white border-2 border-[#004ac6] shadow-md shadow-blue-500/10'
                        : 'bg-white border border-[#dce9ff] hover:border-[#004ac6]/50'
                    }`}
                  >
                    {/* Thumbnail with status badge */}
                    <div className="w-[62px] h-[52px] rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-[#dce9ff] relative">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className={`absolute bottom-0.5 left-0.5 w-4 h-4 rounded-full flex items-center justify-center text-white ${
                          item.status === 'applied'
                            ? 'bg-[#10b981]'
                            : 'bg-[#f59e0b]'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-[11px] text-[#0b1c30] leading-tight line-clamp-2">
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-[#004ac6] font-medium leading-tight mt-1">
                          <span className="bg-[#eff4ff] px-1 py-0.5 rounded text-[#004ac6]">
                            {item.machineCode}
                          </span>
                          <span>{item.line}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#565e74] font-medium mt-1">
                        <div className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-[#565e74]" />
                          <span>{item.views.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <ThumbsUp className="w-3 h-3 text-[#565e74]" />
                          <span>{item.likes}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-[#565e74]" />
                          <span>{item.commentsCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Col 3: Chi tiết cải tiến */}
        <div className="xl:col-span-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col gap-4">
            {!currentItem ? (
              <div className="py-16 px-6 text-center space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mx-auto">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#0b1c30]">
                  Không tìm thấy sáng kiến cải tiến phù hợp
                </h3>
                <p className="text-xs text-[#565e74] max-w-sm mx-auto leading-relaxed">
                  Hãy điều chỉnh bộ lọc hoặc đặt lại điều kiện tìm kiếm để xem chi tiết giải pháp và hiệu quả định lượng.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-1 px-4 py-2 rounded-xl bg-[#004ac6] text-white text-xs font-semibold hover:bg-[#003ea8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Đặt lại bộ lọc
                </button>
              </div>
            ) : (
              <>
                {/* Breadcrumbs */}
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Home className="w-3.5 h-3.5 text-slate-400" />
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <span>Cải tiến kỹ thuật</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <span className="text-slate-800 font-semibold">Chi tiết cải tiến</span>
                </div>

                {/* Title Header */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
                      <Lightbulb className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                      {currentItem.title}
                    </h2>
                    <span className="bg-emerald-600 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>{currentItem.statusText}</span>
                    </span>
                  </div>

                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                </div>

                {/* Metadata line */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#565e74]">
                  <span>
                    Thiết bị: <strong className="text-[#0b1c30]">{currentItem.machineCode}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Line: <strong className="text-[#0b1c30]">{currentItem.line}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Nhà máy: <strong className="text-[#0b1c30]">{currentItem.factory}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Áp dụng: <strong className="text-[#0b1c30]">{currentItem.appliedDate}</strong>
                  </span>
                  <span className="ml-auto font-mono tabular-nums text-[#565e74]">
                    {currentItem.views.toLocaleString()} lượt xem
                  </span>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2">
                  {[
                    { id: 'overview', label: 'Tổng quan' },
                    { id: 'steps', label: 'Triển khai' },
                    { id: 'results', label: 'Kết quả' },
                    { id: 'discuss', label: `Thảo luận (${currentItem.commentsCount})` },
                    { id: 'docs', label: `Tài liệu (${currentItem.documents.length})` },
                    { id: 'history', label: 'Lịch sử' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-[#004ac6] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Body */}
                {(activeTab === 'overview' || activeTab === 'steps') && (
                  <div className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      {/* Left Text */}
                      <div className="lg:col-span-6 space-y-3 text-xs">
                        {activeTab === 'overview' && (
                          <>
                            <div>
                              <h4 className="flex items-center gap-1.5 font-bold text-[#004ac6]">
                                <Cog className="w-3.5 h-3.5" />
                                <span>1. Hiện trạng & Vấn đề</span>
                              </h4>
                              <ul className="mt-1.5 space-y-1 pl-2 text-slate-700">
                                {currentItem.problemPoints.map((p, idx) => (
                                  <li key={idx} className="flex items-start gap-1.5">
                                    <span className="text-slate-400">•</span>
                                    <span>{p}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="flex items-center gap-1.5 font-bold text-[#004ac6]">
                                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                                <span>2. Giải pháp cải tiến</span>
                              </h4>
                              <ul className="mt-1.5 space-y-1 pl-2 text-slate-700">
                                {currentItem.solutionPoints.map((s, idx) => (
                                  <li key={idx} className="flex items-start gap-1.5">
                                    <span className="text-slate-400">•</span>
                                    <span>{s}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </>
                        )}

                        <div>
                          <h4 className="flex items-center gap-1.5 font-bold text-[#004ac6]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{activeTab === 'steps' ? 'Quy trình triển khai chuẩn hóa' : '3. Triển khai'}</span>
                          </h4>
                          <ul className="mt-1.5 space-y-1.5 pl-2 text-slate-700">
                            {currentItem.implementationSteps.map((step, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="w-4 h-4 rounded-full bg-[#eff4ff] text-[#004ac6] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Right: Before / After Comparison */}
                      <div className="lg:col-span-6">
                        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm flex items-center">
                          <div className="flex-1 relative aspect-[4/3] overflow-hidden">
                            <img
                              src={currentItem.beforeImage}
                              alt="Trước cải tiến"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2 left-2 bg-[#ef4444] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                              Trước cải tiến
                            </span>
                          </div>

                          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-[#004ac6] text-white flex items-center justify-center shadow-lg ring-2 ring-white">
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                          </div>

                          <div className="flex-1 relative aspect-[4/3] overflow-hidden">
                            <img
                              src={currentItem.afterImage}
                              alt="Sau cải tiến"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2 left-2 bg-[#10b981] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                              Sau cải tiến
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {(activeTab === 'overview' || activeTab === 'results') && (
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded bg-[#10b981] text-white flex items-center justify-center text-[10px]">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <h4 className="font-bold text-xs text-slate-900">
                        {activeTab === 'results' ? 'Kết quả đo lường KPI trước & sau cải tiến' : '4. Kết quả thực tế (đã xác nhận)'}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {currentItem.quantitativeResults.metric1.label}
                          </div>
                          <div className="text-xs font-semibold text-slate-800 mt-0.5 font-mono tabular-nums">
                            {currentItem.quantitativeResults.metric1.before} → {currentItem.quantitativeResults.metric1.after}
                          </div>
                        </div>
                        <span className="bg-emerald-50 text-emerald-600 font-bold text-xs px-2 py-1 rounded-md flex items-center gap-1 font-mono tabular-nums">
                          <TrendingDown className="w-3 h-3" />
                          <span>{currentItem.quantitativeResults.metric1.diff}</span>
                        </span>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {currentItem.quantitativeResults.metric2.label}
                          </div>
                          <div className="text-xs font-semibold text-slate-800 mt-0.5 font-mono tabular-nums">
                            {currentItem.quantitativeResults.metric2.before} → {currentItem.quantitativeResults.metric2.after}
                          </div>
                        </div>
                        <span className="bg-emerald-50 text-emerald-600 font-bold text-xs px-2 py-1 rounded-md flex items-center gap-1 font-mono tabular-nums">
                          <TrendingUp className="w-3 h-3" />
                          <span>{currentItem.quantitativeResults.metric2.diff}</span>
                        </span>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {currentItem.quantitativeResults.metric3.label}
                          </div>
                          <div className="text-xs font-semibold text-slate-800 mt-0.5 font-mono tabular-nums">
                            {currentItem.quantitativeResults.metric3.before} → {currentItem.quantitativeResults.metric3.after}
                          </div>
                        </div>
                        <span className="bg-emerald-50 text-emerald-600 font-bold text-xs px-2 py-1 rounded-md flex items-center gap-1 font-mono tabular-nums">
                          <TrendingDown className="w-3 h-3" />
                          <span>{currentItem.quantitativeResults.metric3.diff}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'discuss' && (
                  <div className="space-y-2.5 pt-1 text-xs">
                    <div className="p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#0b1c30]">{currentItem.proposer.name} · {currentItem.proposer.role}</span>
                        <span className="text-[10px] text-[#565e74]">Ngày áp dụng {currentItem.appliedDate}</span>
                      </div>
                      <p className="text-[#565e74] leading-relaxed">
                        Đã nghiệm thu ổn định trên thiết bị {currentItem.machineCode} ({currentItem.line}). Có thể nhân rộng sang các dây chuyền tương đồng.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#0b1c30]">Ban Thẩm định Kaizen · {currentItem.factory}</span>
                        <span className="text-[10px] text-emerald-700 font-semibold">Đã xác nhận hiệu quả</span>
                      </div>
                      <p className="text-[#565e74] leading-relaxed">
                        Xác nhận mức cải thiện {currentItem.quantitativeResults.metric1.label}: {currentItem.quantitativeResults.metric1.diff}.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'docs' && (
                  <div className="space-y-2 pt-1 text-xs">
                    {currentItem.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff]">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${doc.color === 'red' ? 'bg-red-600' : 'bg-[#004ac6]'}`}>
                            {doc.type.toUpperCase()}
                          </span>
                          <span className="font-semibold text-[#0b1c30]">{doc.name}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#004ac6]">Tài liệu chuẩn hóa</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'history' && (
                  <div className="space-y-2 pt-1 text-xs">
                    {currentItem.appliedScope.map((scope, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff]">
                        <span className="font-semibold text-[#0b1c30]">
                          Triển khai trên {scope.machine}
                        </span>
                        <span className="text-[11px] text-emerald-700 font-semibold">{scope.statusText}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Col 4: Right Sidebar Widgets */}
        {currentItem && (
        <div className="xl:col-span-2 space-y-3.5">
          {/* Widget 1: Người đề xuất */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Users className="w-4 h-4 text-[#004ac6]" />
              <h3 className="font-bold text-slate-900 text-xs tracking-tight">
                Người đề xuất
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full ring-2 ring-blue-100 overflow-hidden bg-slate-100 flex-shrink-0">
                <img
                  src={currentItem.proposer.avatar}
                  alt={currentItem.proposer.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 leading-tight">
                  {currentItem.proposer.name}
                </h4>
                <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                  {currentItem.proposer.role}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-1.5">
              <span className="text-xs font-medium text-amber-800">Đóng góp</span>
              <span className="text-xs font-bold text-amber-700 font-mono tabular-nums">
                +{currentItem.proposer.pointsAwarded} điểm
              </span>
            </div>
          </div>

          {/* Widget 2: Nhóm thực hiện */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Users className="w-4 h-4 text-[#004ac6]" />
              <h3 className="font-bold text-slate-900 text-xs tracking-tight">
                Nhóm thực hiện
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {currentItem.team.map((t, idx) => (
                <div
                  key={idx}
                  className="w-8 h-8 rounded-full ring-2 ring-white overflow-hidden bg-slate-200 shadow-2xs"
                  title={t.name}
                >
                  <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
                </div>
              ))}
              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center border border-slate-200">
                +{currentItem.additionalTeamCount}
              </div>
            </div>
          </div>

          {/* Widget 3: Phạm vi áp dụng */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-2.5 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Target className="w-4 h-4 text-[#004ac6]" />
              <h3 className="font-bold text-slate-900 text-xs tracking-tight">
                Phạm vi áp dụng
              </h3>
            </div>

            <div className="space-y-1.5 text-slate-700">
              {currentItem.appliedScope.map((scope, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px]">
                    ✓
                  </span>
                  <span>
                    <strong>{scope.machine}</strong> ({scope.statusText})
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Widget 4: Tài liệu liên quan */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-2.5 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Download className="w-4 h-4 text-[#004ac6]" />
              <h3 className="font-bold text-slate-900 text-xs tracking-tight">
                Tài liệu liên quan
              </h3>
            </div>

            <div className="space-y-2">
              {currentItem.documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setActiveTab('docs')}
                  className="flex items-center justify-between gap-2 p-1 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center text-[8px] font-bold text-white flex-shrink-0 ${
                        doc.color === 'red' ? 'bg-[#ef4444]' : 'bg-[#004ac6]'
                      }`}
                    >
                      {doc.type.toUpperCase()}
                    </span>
                    <span className="text-[11px] text-slate-800 group-hover:text-[#004ac6] truncate font-medium">
                      {doc.name}
                    </span>
                  </div>
                  <Download className="w-3.5 h-3.5 text-[#004ac6] flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
