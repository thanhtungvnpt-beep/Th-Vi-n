import React, { useState, useMemo } from 'react';
import {
  MessageSquare,
  Users,
  CheckCircle2,
  Star,
  Plus,
  Filter,
  Search,
  RotateCcw,
  Eye,
  ThumbsUp,
  Flame,
  Award,
  ArrowRight,
  Check,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { DiscussionItem } from '../../types';

interface CommunityModuleProps {
  discussions: DiscussionItem[];
  onOpenNewModal: () => void;
  onSelectDiscussion?: (item: DiscussionItem) => void;
  searchQuery?: string;
}

export const CommunityModule: React.FC<CommunityModuleProps> = ({
  discussions,
  onOpenNewModal,
  onSelectDiscussion,
  searchQuery = '',
}) => {
  const [activeTopic, setActiveTopic] = useState('all');
  const [activeSort, setActiveSort] = useState('latest');
  const [keyword, setKeyword] = useState('');
  const [deviceModel, setDeviceModel] = useState('Tất cả');
  const [vendor, setVendor] = useState('Tất cả');
  const [statusFilter, setStatusFilter] = useState<'all' | 'discussing' | 'solved' | 'pending_confirm'>('all');

  const stats = useMemo(() => {
    const solved = discussions.filter((d) => d.status === 'solved').length;
    const discussing = discussions.filter((d) => d.status === 'discussing').length;
    const pendingConfirm = discussions.filter((d) => d.status === 'pending_confirm').length;
    return {
      total: discussions.length,
      solved,
      discussing,
      pendingConfirm,
      helpfulRate: discussions.length > 0 ? Math.round((solved / discussions.length) * 100) : 98,
      byTopic: {
        qa: discussions.filter((d) => d.topic === 'qa').length,
        repair: discussions.filter((d) => d.topic === 'repair').length,
        improve: discussions.filter((d) => d.topic === 'improve').length,
        sharing: discussions.filter((d) => d.topic === 'sharing').length,
        notice: discussions.filter((d) => d.topic === 'notice').length,
      },
    };
  }, [discussions]);

  const filteredDiscussions = useMemo(() => {
    const combinedQuery = (keyword.trim() || searchQuery.trim()).toLowerCase();
    const list = discussions.filter((item) => {
      if (activeTopic !== 'all' && item.topic !== activeTopic) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      const haystack = `${item.title} ${item.content} ${item.topicText} ${item.author.name} ${item.author.role}`.toLowerCase();
      if (deviceModel !== 'Tất cả' && !haystack.includes(deviceModel.toLowerCase())) return false;
      if (vendor !== 'Tất cả' && !haystack.includes(vendor.toLowerCase())) return false;
      if (combinedQuery && !haystack.includes(combinedQuery)) return false;
      return true;
    });

    if (activeSort === 'popular') {
      return [...list].sort((a, b) => b.views - a.views);
    }
    if (activeSort === 'active') {
      return [...list].sort((a, b) => b.repliesCount + b.likes - (a.repliesCount + a.likes));
    }
    if (activeSort === 'solved') {
      return [...list].sort((a, b) => Number(b.status === 'solved') - Number(a.status === 'solved'));
    }
    return list;
  }, [discussions, activeTopic, statusFilter, deviceModel, vendor, keyword, searchQuery, activeSort]);

  const handleReset = () => {
    setActiveTopic('all');
    setActiveSort('latest');
    setKeyword('');
    setDeviceModel('Tất cả');
    setVendor('Tất cả');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-3.5 select-none">
      {/* 1. Header Banner (Light Editorial) */}
      <div className="rounded-2xl bg-[#eff4ff] border border-[#dce9ff] p-5 text-[#0b1c30]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-[460px]">
            <h1 className="text-2xl font-bold tracking-tight text-[#0b1c30]">
              Cộng đồng kỹ thuật
            </h1>
            <p className="text-[#565e74] text-xs font-normal mt-1.5 leading-relaxed">
              Hỏi đáp • Thảo luận • Chia sẻ kinh nghiệm • Giải quyết vấn đề cùng chuyên gia
            </p>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-[420px]">
            {/* Stat 1 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mb-1">
                <MessageSquare className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#0b1c30] tracking-tight leading-none mt-0.5">
                {stats.total}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Bài thảo luận
              </div>
            </div>

            {/* Stat 2 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 tracking-tight leading-none mt-0.5">
                {stats.solved}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Đã giải quyết
              </div>
            </div>

            {/* Stat 3 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-1">
                <Users className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-amber-700 tracking-tight leading-none mt-0.5">
                {stats.discussing}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Đang thảo luận
              </div>
            </div>

            {/* Stat 4 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mb-1">
                <Star className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#004ac6] tracking-tight leading-none mt-0.5">
                {stats.helpfulRate}%
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Tỷ lệ giải đáp
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Subnav Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `Tất cả (${stats.total})` },
            { id: 'qa', label: `Hỏi & Đáp (${stats.byTopic.qa})` },
            { id: 'repair', label: `Kinh nghiệm sửa chữa (${stats.byTopic.repair})` },
            { id: 'improve', label: `Cải tiến & tối ưu (${stats.byTopic.improve})` },
            { id: 'sharing', label: `Chia sẻ kỹ thuật (${stats.byTopic.sharing})` },
            { id: 'notice', label: `Thông báo (${stats.byTopic.notice})` },
          ].map((cat) => {
            const isActive = activeTopic === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveTopic(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#004ac6] text-white shadow-sm'
                    : 'bg-white text-[#565e74] border border-[#dce9ff] hover:bg-[#eff4ff] hover:text-[#0b1c30]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={onOpenNewModal}
          className="px-4 py-2 bg-[#004ac6] hover:bg-[#003ea8] text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Đăng thảo luận</span>
        </button>
      </div>

      {/* 3. Main Grid: Filter (Left), Discussions Stream (Center), Widgets (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Left Filter */}
        <div className="xl:col-span-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-3.5 select-none">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-bold text-slate-900 text-sm tracking-tight">
                Bộ lọc thảo luận
              </h3>
              <Filter className="w-3.5 h-3.5 text-[#1864f3]" />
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
                  className="w-full h-8 bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 text-xs pl-8 pr-2.5 rounded-lg outline-none"
                />
              </div>
            </div>

            {/* Chủ đề */}
            <div className="space-y-1.5 text-xs">
              <label className="text-[11px] font-semibold text-slate-700 block">Chủ đề</label>
              <div className="space-y-1.5 text-slate-600">
                {[
                  { id: 'all', label: `Tất cả chủ đề (${stats.total})` },
                  { id: 'qa', label: `Hỏi & Đáp (${stats.byTopic.qa})` },
                  { id: 'repair', label: `Kinh nghiệm sửa chữa (${stats.byTopic.repair})` },
                  { id: 'improve', label: `Cải tiến & tối ưu (${stats.byTopic.improve})` },
                  { id: 'sharing', label: `Chia sẻ kỹ thuật (${stats.byTopic.sharing})` },
                  { id: 'notice', label: `Thông báo (${stats.byTopic.notice})` },
                ].map((t) => {
                  const active = activeTopic === t.id;
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setActiveTopic(t.id)}
                      className="w-full flex items-center gap-2 cursor-pointer text-left"
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                          active
                            ? 'bg-[#004ac6] border-[#004ac6] text-white'
                            : 'bg-white border-slate-300'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className={active ? 'font-medium text-slate-900' : 'text-slate-600'}>
                        {t.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Thiết bị / Model */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Thiết bị / Model</label>
              <div className="relative">
                <select
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  className="w-full h-8 bg-slate-50 border border-slate-200 text-slate-800 text-xs px-2.5 rounded-lg outline-none appearance-none pr-7 cursor-pointer"
                >
                  <option value="Tất cả">Tất cả</option>
                  <option value="EDM-04">EDM-04 (M-V800)</option>
                  <option value="CNC-02">CNC-02 (GENOS)</option>
                  <option value="EDM-05">EDM-05 (ALN400G)</option>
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
                  className="w-full h-8 bg-slate-50 border border-slate-200 text-slate-800 text-xs px-2.5 rounded-lg outline-none appearance-none pr-7 cursor-pointer"
                >
                  <option value="Tất cả">Tất cả</option>
                  <option value="KHV">KHV</option>
                  <option value="KTECH">KTECH</option>
                  <option value="HSTEC">HSTEC</option>
                  <option value="DREAM TECH">DREAM TECH</option>
                  <option value="HOJEONGB">HOJEONGB</option>
                  <option value="HOJEONG VINA">HOJEONG VINA</option>
                  <option value="DAAL">DAAL</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Trạng thái */}
            <div className="space-y-1.5 text-xs">
              <label className="text-[11px] font-semibold text-slate-700 block">Trạng thái</label>
              <div className="space-y-1.5 text-slate-600">
                {[
                  { id: 'all', label: `Tất cả (${stats.total})` },
                  { id: 'discussing', label: `Đang thảo luận (${stats.discussing})` },
                  { id: 'solved', label: `Đã có giải pháp (${stats.solved})` },
                  { id: 'pending_confirm', label: `Chờ xác nhận (${stats.pendingConfirm})` },
                ].map((st) => {
                  const active = statusFilter === st.id;
                  return (
                    <button
                      type="button"
                      key={st.id}
                      onClick={() => setStatusFilter(st.id as 'all' | 'discussing' | 'solved' | 'pending_confirm')}
                      className="w-full flex items-center gap-2 cursor-pointer text-left"
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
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
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="w-full h-8 bg-white hover:bg-[#eff4ff] text-[#004ac6] font-semibold text-xs rounded-xl border border-[#dce9ff] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại bộ lọc</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center: Discussions Feed */}
        <div className="xl:col-span-6 space-y-3">
          {/* Sorting Tabs */}
          <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-1.5 border border-[#dce9ff] shadow-2xs flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'latest', label: 'Mới nhất' },
                { id: 'popular', label: 'Được quan tâm' },
                { id: 'active', label: 'Nhiều tương tác' },
                { id: 'solved', label: 'Đã giải quyết' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSort(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeSort === tab.id
                      ? 'bg-[#004ac6] text-white shadow-xs'
                      : 'text-[#565e74] hover:bg-[#eff4ff]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-semibold text-[#565e74] px-2 tabular-nums">
              {filteredDiscussions.length} bài viết
            </span>
          </div>

          {/* Discussion Cards */}
          <div className="space-y-3">
            {filteredDiscussions.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-[#dce9ff] text-center text-xs text-[#565e74]">
                Không có bài thảo luận phù hợp với bộ lọc hoặc từ khóa tìm kiếm.
              </div>
            ) : (
              filteredDiscussions.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectDiscussion && onSelectDiscussion(item)}
                  className="bg-white rounded-2xl p-4 border border-[#dce9ff] shadow-sm hover:border-[#004ac6]/60 transition-all cursor-pointer flex gap-3.5"
                >
                {/* Thumbnail */}
                <div className="w-[84px] h-[72px] rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                  <img
                    src={item.thumbnail || '/extracted/thumb_spindle.png'}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {item.topicText}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ml-auto ${
                          item.status === 'solved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : item.status === 'pending_confirm'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {item.statusText}
                      </span>
                    </div>

                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-snug line-clamp-1">
                      {item.title}
                    </h4>

                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {item.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full overflow-hidden bg-slate-200">
                        <img src={item.author.avatar} alt={item.author.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="font-medium text-slate-800">{item.author.name}</span>
                      <span>•</span>
                      <span className="text-[11px] text-slate-400">{item.timeAgo}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        {item.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                        {item.repliesCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                        {item.likes}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              ))
            )}
          </div>
        </div>

        {/* Right Widgets */}
        <div className="xl:col-span-3 space-y-3.5">
          {/* Widget 1: Thảo luận nổi bật tuần */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <h3 className="font-bold text-slate-900 text-xs tracking-tight">
                Thảo luận nổi bật tuần
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                { rank: 1, title: 'Cách xử lý lỗi E210 hiệu quả dòng EDM', likes: 106, comments: 48, img: '/extracted/thumb_spindle.png' },
                { rank: 2, title: 'Tối ưu hệ thống lọc dung dịch EDM', likes: 92, comments: 36, img: '/extracted/thumb_servo.png' },
                { rank: 3, title: 'Giải pháp gá đặt nhanh CNC', likes: 88, comments: 28, img: '/extracted/thumb_jig.png' },
              ].map((item) => (
                <div key={item.rank} className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                    {item.rank}
                  </span>
                  <div className="w-10 h-8 rounded overflow-hidden bg-slate-100 flex-shrink-0">
                    <img src={item.img} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-800 text-[11px] truncate">{item.title}</div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                      <span>👍 {item.likes}</span>
                      <span>💬 {item.comments}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Widget 2: Thành viên tích cực */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Award className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-900 text-xs tracking-tight">
                Thành viên tích cực
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                { rank: 1, name: 'Nguyễn Quốc Hưng', points: '+326 điểm', avatar: '/extracted/avatar_user.png' },
                { rank: 2, name: 'Trần Văn Minh', points: '+298 điểm', avatar: '/extracted/avatar_author.png' },
                { rank: 3, name: 'Lê Anh Tuấn', points: '+276 điểm', avatar: '/extracted/avatar_author.png' },
              ].map((user) => (
                <div key={user.rank} className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-slate-50">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                      {user.rank}
                    </span>
                    <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-100 flex-shrink-0">
                      <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="font-semibold text-slate-800 text-xs truncate">{user.name}</div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex-shrink-0">
                    {user.points}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Widget 3: Từ thảo luận đến tri thức chính thức */}
          <div className="bg-gradient-to-br from-amber-500/10 via-blue-500/10 to-indigo-500/10 border border-blue-200/80 rounded-2xl p-4 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-700">
              <Sparkles className="w-4 h-4" />
              <span>Từ thảo luận đến tri thức chính thức</span>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Những chủ đề có giá trị thực tiễn sẽ được đề xuất chuyển thành bài xử lý sự cố, tài liệu kỹ thuật hoặc bài cải tiến.
            </p>
            <div className="pt-1 flex items-center gap-1 text-[#1864f3] font-semibold text-xs cursor-pointer hover:underline">
              <span>Xem hướng dẫn đề xuất</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
