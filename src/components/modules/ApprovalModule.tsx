import React, { useState, useMemo } from 'react';
import {
  ClipboardCheck,
  CheckCircle2,
  RotateCcw,
  XCircle,
  Filter,
  History,
  Home,
  ChevronRight,
  Clock,
  Check,
  X,
  Star,
  ArrowRight,
  Eye,
  ThumbsUp,
  FileText,
  AlertTriangle,
  Cog,
  Wrench,
  ChevronDown,
  ShieldAlert,
} from 'lucide-react';
import { ApprovalQueueItem, UserRole } from '../../types';

interface ApprovalModuleProps {
  queueItems: ApprovalQueueItem[];
  currentRole?: UserRole;
  searchQuery?: string;
  approvalCounters?: {
    approved: number;
    revision: number;
    rejected: number;
  };
  onApproveItem: (id: string, notes?: string) => void;
  onRequestEdit: (id: string, notes: string) => void;
  onRejectItem: (id: string, notes: string) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Quản trị hệ thống (Admin)',
  knowledge_manager: 'Quản lý Tri thức (KM)',
  technical_expert: 'Chuyên gia Kỹ thuật',
  content_approver: 'Ban Phê duyệt Nội dung',
  ai_admin: 'Quản trị AI & Tri thức',
  technician: 'Kỹ thuật viên sàn máy',
  viewer: 'Người xem (Viewer)',
};

export const ApprovalModule: React.FC<ApprovalModuleProps> = ({
  queueItems,
  currentRole = 'technical_expert',
  searchQuery = '',
  approvalCounters = { approved: 1248, revision: 18, rejected: 6 },
  onApproveItem,
  onRequestEdit,
  onRejectItem,
}) => {
  const [selectedId, setSelectedId] = useState(queueItems[0]?.id || 'appr-01');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'urgent'>('newest');
  const [activeTab, setActiveTab] = useState('content');
  const [rating, setRating] = useState(5);
  const [checklist, setChecklist] = useState({
    clearAndFull: true,
    safeAndFeasible: true,
    evidenceAttached: true,
    practicalUsability: true,
  });
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [commentsById, setCommentsById] = useState<Record<string, Array<{ id: string; author: string; role: string; text: string; time: string }>>>({});
  const [newCommentText, setNewCommentText] = useState('');

  const canReview = ['admin', 'knowledge_manager', 'content_approver', 'technical_expert'].includes(currentRole);

  const categoryCounts = useMemo(() => {
    return {
      all: queueItems.length,
      document: queueItems.filter((i) => i.type === 'document').length,
      incident: queueItems.filter((i) => i.type === 'incident').length,
      improvement: queueItems.filter((i) => i.type === 'improvement').length,
      discussion: queueItems.filter((i) => i.type === 'discussion').length,
    };
  }, [queueItems]);

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = queueItems.filter((item) => {
      if (activeCategory !== 'all' && item.type !== activeCategory) return false;
      if (q) {
        const matches =
          item.title.toLowerCase().includes(q) ||
          item.author.toLowerCase().includes(q) ||
          item.vendor.toLowerCase().includes(q) ||
          item.equipment.toLowerCase().includes(q) ||
          item.model.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    if (sortOrder === 'urgent') {
      return [...list].sort((a, b) => Number(Boolean(b.isUrgent)) - Number(Boolean(a.isUrgent)));
    }
    return list;
  }, [queueItems, activeCategory, searchQuery, sortOrder]);

  const currentItem =
    filteredQueue.find((item) => item.id === selectedId) || filteredQueue[0];

  const handleApprove = () => {
    if (!currentItem || !canReview) return;
    onApproveItem(currentItem.id, reviewerNotes);
    setActionNotice(`Đã phê duyệt và xuất bản: "${currentItem.title}"`);
    setReviewerNotes('');
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleRequestEdit = () => {
    if (!currentItem || !canReview) return;
    onRequestEdit(currentItem.id, reviewerNotes || 'Vui lòng bổ sung thêm thông số kỹ thuật đo kiểm');
    setActionNotice(`Đã gửi yêu cầu chỉnh sửa cho ${currentItem.author}`);
    setReviewerNotes('');
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleReject = () => {
    if (!currentItem || !canReview) return;
    onRejectItem(currentItem.id, reviewerNotes || 'Nội dung không đạt tiêu chuẩn an toàn');
    setActionNotice(`Đã từ chối bài: "${currentItem.title}"`);
    setReviewerNotes('');
    setTimeout(() => setActionNotice(null), 4000);
  };

  return (
    <div className="space-y-3.5 select-none">
      {/* Action Notification Banner */}
      {actionNotice && (
        <div className="p-3 bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-white/80 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* RBAC Read-only Notice */}
      {!canReview && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Vai trò hiện tại (<strong>{ROLE_LABELS[currentRole]}</strong>) chỉ có quyền xem danh sách chờ duyệt. Chỉ <strong>Chuyên gia kỹ thuật</strong>, <strong>Quản lý tri thức</strong>, <strong>Ban phê duyệt</strong> hoặc <strong>Admin</strong> mới có quyền phê duyệt / từ chối.
          </span>
        </div>
      )}

      {/* 1. Top Banner (Light Editorial) */}
      <div className="rounded-2xl bg-[#eff4ff] border border-[#dce9ff] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-[460px]">
            <h1 className="text-2xl font-bold tracking-tight text-[#0b1c30]">
              Phê duyệt nội dung
            </h1>
            <p className="text-[#565e74] text-xs font-normal mt-1.5 leading-relaxed">
              Kiểm duyệt • Xác nhận chất lượng • Xuất bản tri thức kỹ thuật chuẩn
            </p>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-[420px]">
            {/* Stat 1 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mb-1">
                <ClipboardCheck className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#0b1c30] tracking-tight leading-none mt-0.5">
                {queueItems.length}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Chờ phê duyệt
              </div>
            </div>

            {/* Stat 2 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 tracking-tight leading-none mt-0.5">
                {approvalCounters.approved.toLocaleString('en-US')}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Đã phê duyệt
              </div>
            </div>

            {/* Stat 3 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-1">
                <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-amber-700 tracking-tight leading-none mt-0.5">
                {approvalCounters.revision}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Yêu cầu chỉnh sửa
              </div>
            </div>

            {/* Stat 4 */}
            <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-1">
                <XCircle className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-rose-700 tracking-tight leading-none mt-0.5">
                {approvalCounters.rejected}
              </div>
              <div className="text-[11px] text-[#565e74] font-medium mt-1">
                Đã từ chối
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Subnav Pills & Right Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `Tất cả (${categoryCounts.all})` },
            { id: 'document', label: `Tài liệu (${categoryCounts.document})` },
            { id: 'incident', label: `Xử lý sự cố (${categoryCounts.incident})` },
            { id: 'improvement', label: `Cải tiến (${categoryCounts.improvement})` },
            { id: 'discussion', label: `Bài thảo luận (${categoryCounts.discussion})` },
          ].map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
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

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'urgent' : 'newest'))}
            className="px-3.5 py-2 bg-white hover:bg-[#eff4ff] text-[#0b1c30] text-xs font-semibold rounded-xl border border-[#dce9ff] flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-[#004ac6]" />
            <span>{sortOrder === 'urgent' ? 'Đang ưu tiên khẩn cấp' : 'Lọc ưu tiên khẩn cấp'}</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className="px-3.5 py-2 bg-white hover:bg-[#eff4ff] text-[#0b1c30] text-xs font-semibold rounded-xl border border-[#dce9ff] flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-[#004ac6]" />
            <span>Lịch sử phê duyệt</span>
          </button>
        </div>
      </div>

      {/* 3. 3-Column Content Layout: Left Queue, Center Detail Review, Right Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Left Queue List */}
        <div className="xl:col-span-3 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-bold text-xs text-[#0b1c30] tracking-tight">
              Danh sách chờ phê duyệt ({filteredQueue.length})
            </span>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'urgent' : 'newest'))}
              className="flex items-center gap-1 text-xs font-medium text-[#565e74] bg-white border border-[#dce9ff] rounded-lg px-2 py-1 cursor-pointer"
            >
              <span>{sortOrder === 'newest' ? 'Mới nhất' : 'Khẩn cấp'}</span>
              <ChevronDown className="w-3 h-3 text-[#565e74]" />
            </button>
          </div>

          <div className="space-y-2">
            {filteredQueue.length === 0 ? (
              <div className="p-6 bg-white border border-[#dce9ff] rounded-xl text-center text-xs text-[#565e74]">
                Không có hồ sơ chờ phê duyệt phù hợp với bộ lọc hoặc từ khóa tìm kiếm.
              </div>
            ) : (
              filteredQueue.map((item) => {
                const isSelected = currentItem?.id === item.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer flex gap-2.5 relative ${
                      isSelected
                        ? 'bg-white border-2 border-[#004ac6] shadow-md shadow-blue-500/10'
                        : 'bg-white border border-[#dce9ff] hover:border-[#004ac6]/50'
                    }`}
                  >
                    {/* Urgent indicator */}
                    {item.isUrgent && (
                      <span className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white" title="Khẩn cấp" />
                    )}

                    {/* Thumbnail */}
                    <div className="w-[62px] h-[52px] rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-[#dce9ff]">
                      <img
                        src={
                          item.type === 'incident'
                            ? '/extracted/thumb_spindle.png'
                            : item.type === 'improvement'
                            ? '/extracted/thumb_servo.png'
                            : '/extracted/thumb_hydraulic.png'
                        }
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="bg-[#eff4ff] text-[#004ac6] text-[9px] font-bold px-1.5 py-0.2 rounded inline-block mb-1">
                          {item.typeText}
                        </span>
                        <h5 className="font-bold text-xs text-[#0b1c30] leading-tight line-clamp-1">
                          {item.title}
                        </h5>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#565e74] mt-1">
                        <span className="truncate">{item.author} | {item.vendor}</span>
                        <span className="text-[#565e74] flex items-center gap-0.5 shrink-0">
                          <Clock className="w-2.5 h-2.5" /> {item.submittedAt}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Center: Detailed Content Review */}
        <div className="xl:col-span-6 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
          {!currentItem ? (
            <div className="py-16 px-6 text-center space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mx-auto">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0b1c30]">
                Không có hồ sơ nào khớp bộ lọc hiện tại
              </h3>
              <p className="text-xs text-[#565e74] max-w-sm mx-auto leading-relaxed">
                Hãy xóa từ khóa tìm kiếm hoặc chọn danh mục khác ở phía trên để tiếp tục kiểm duyệt hàng đợi.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="mt-1 px-4 py-2 rounded-xl bg-[#004ac6] text-white text-xs font-semibold hover:bg-[#003ea8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Hiển thị toàn bộ hàng đợi
              </button>
            </div>
          ) : (
            <>
              {/* Breadcrumb */}
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <Home className="w-3.5 h-3.5 text-slate-400" />
                <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                <span>Phê duyệt nội dung</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                <span className="text-slate-800 font-semibold">Chi tiết nội dung</span>
              </div>

              {/* Title Header */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center">
                    <Wrench className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    {currentItem.title}
                  </h2>
                </div>

                <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0">
                  <Clock className="w-3 h-3" />
                  <span>Chờ phê duyệt</span>
                </span>
              </div>

              {/* Metadata line */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#565e74]">
                <span className="font-semibold text-[#004ac6]">{currentItem.typeText}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Thiết bị: <strong className="text-[#0b1c30]">{currentItem.equipment}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Model: <strong className="text-[#0b1c30]">{currentItem.model}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Vendor: <strong className="text-[#0b1c30]">{currentItem.vendor}</strong>
                </span>
              </div>

              {/* Author line */}
              <div className="flex items-center justify-between text-xs text-slate-500 py-1.5 border-y border-slate-100 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-200">
                    <img src={currentItem.authorAvatar} alt={currentItem.author} className="w-full h-full object-cover" />
                  </div>
                  <span className="font-semibold text-slate-800">{currentItem.author}</span>
                  <span className="text-[11px] text-slate-400">({currentItem.authorRole})</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums">
                  <span>Gửi: {currentItem.submittedAt}</span>
                  <span>Phiên bản: {currentItem.version}</span>
                  <span>{currentItem.views} lượt xem</span>
                  <span>{currentItem.ratingsCount} hữu ích</span>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2">
                {[
                  { id: 'content', label: 'Nội dung' },
                  { id: 'attachments', label: `Tài liệu đính kèm (${Math.max(2, currentItem.steps.length)})` },
                  { id: 'history', label: 'Lịch sử chỉnh sửa' },
                  { id: 'comments', label: `Bình luận (${2 + (commentsById[currentItem.id]?.length || 0)})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#004ac6] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content Body */}
              {activeTab === 'content' && (
                <div className="space-y-4 pt-1">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    {/* Left Details */}
                    <div className="lg:col-span-7 space-y-3 text-xs">
                      <div>
                        <h4 className="flex items-center gap-1.5 font-bold text-red-600">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>1. Hiện tượng</span>
                        </h4>
                        <ul className="mt-1 space-y-1 pl-2 text-slate-700">
                          {currentItem.phenomenon.map((p, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-slate-400">•</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="flex items-center gap-1.5 font-bold text-[#004ac6]">
                          <Cog className="w-3.5 h-3.5" />
                          <span>2. Nguyên nhân xác định</span>
                        </h4>
                        <ul className="mt-1 space-y-1 pl-2 text-slate-700">
                          {currentItem.rootCauses.map((r, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-slate-400">•</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Right Image */}
                    <div className="lg:col-span-5">
                      <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                        <img src="/extracted/spindle_monitor.png" alt={currentItem.title} className="w-full h-auto object-cover" />
                      </div>
                    </div>
                  </div>

                  {/* 3. Cách xử lý */}
                  <div>
                    <h4 className="flex items-center gap-1.5 font-bold text-[#004ac6] text-xs mb-2">
                      <Wrench className="w-3.5 h-3.5" />
                      <span>3. Cách xử lý</span>
                    </h4>
                    <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1">
                      {currentItem.steps.map((st, idx, arr) => (
                        <React.Fragment key={idx}>
                          <div className="flex-1 min-w-[95px] max-w-[120px] bg-slate-50 border border-slate-200 rounded-xl p-1.5 flex flex-col items-center text-center">
                            <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 mb-1.5">
                              <img src={st.image} alt={st.title} className="w-full h-full object-cover" />
                              <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-[#004ac6] text-white flex items-center justify-center text-[9px] font-bold">
                                {st.number}
                              </div>
                            </div>
                            <p className="text-[10px] font-medium text-slate-800 leading-tight line-clamp-2">
                              {st.title}
                            </p>
                          </div>
                          {idx < arr.length - 1 && (
                            <ArrowRight className="w-3.5 h-3.5 text-[#004ac6] flex-shrink-0" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* 4. Kết quả */}
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-2.5 text-xs">
                    <span className="font-bold text-emerald-800 flex items-center gap-1.5 mb-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-600" />
                      4. Kết quả
                    </span>
                    <p className="text-slate-700 text-[11px] leading-relaxed">
                      {currentItem.expectedResult}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'attachments' && (
                <div className="space-y-2.5 pt-1 text-xs">
                  <div className="text-[11px] text-[#565e74] font-medium">
                    Hồ sơ minh chứng & sơ đồ kỹ thuật đi kèm cho {currentItem.equipment} ({currentItem.model}):
                  </div>
                  {[
                    { name: `Bien_ban_kiem_dinh_${currentItem.equipment}.pdf`, size: '2.4 MB', format: 'PDF' },
                    { name: `So_do_thao_lap_${currentItem.model.replace(/\s+/g, '_')}.dwg`, size: '4.1 MB', format: 'CAD' },
                    ...currentItem.steps.map((s, idx) => ({
                      name: `Anh_hien_truong_Buoc_${idx + 1}.png`,
                      size: `${(0.8 + idx * 0.3).toFixed(1)} MB`,
                      format: 'IMG',
                    })),
                  ].slice(0, Math.max(2, currentItem.steps.length)).map((att, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded bg-[#004ac6] text-white font-mono text-[10px] font-bold shrink-0">
                          {att.format}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0b1c30] truncate">{att.name}</div>
                          <div className="text-[10px] text-[#565e74] font-mono tabular-nums">Dung lượng: {att.size}</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                        Đã đính kèm
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-2.5 pt-1 text-xs">
                  {[
                    {
                      ver: currentItem.version,
                      actor: currentItem.author,
                      time: currentItem.submittedAt,
                      note: `Gửi hồ sơ lên hàng đợi phê duyệt (${currentItem.typeText}).`,
                    },
                    {
                      ver: 'v0.9',
                      actor: 'Hệ thống SmartGuard AI',
                      time: 'Trước khi gửi 15 phút',
                      note: `Kiểm tra tự động trùng lặp cho mã thiết bị ${currentItem.equipment} · Không phát hiện xung đột SOP.`,
                    },
                  ].map((log, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0b1c30]">
                          Phiên bản {log.ver} · {log.actor}
                        </span>
                        <span className="text-[11px] text-[#565e74] font-mono tabular-nums">{log.time}</span>
                      </div>
                      <p className="text-[#565e74] leading-relaxed">{log.note}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'comments' && (
                <div className="space-y-3 pt-1 text-xs">
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {[
                      {
                        id: 'c-init-1',
                        author: 'Lê Minh Quân',
                        role: 'Chuyên gia Kỹ thuật',
                        text: `Thông số kiểm tra ${currentItem.equipment} rất rõ ràng, cần giữ lưu ý ngắt nguồn trước bước hiệu chuẩn.`,
                        time: '1 giờ trước',
                      },
                      {
                        id: 'c-init-2',
                        author: currentItem.author,
                        role: currentItem.authorRole,
                        text: 'Đã bổ sung hình ảnh đo thực tế tại hiện trường để ban phê duyệt đối chiếu.',
                        time: '35 phút trước',
                      },
                      ...(commentsById[currentItem.id] || []),
                    ].map((c) => (
                      <div key={c.id} className="p-2.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff]">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-[#0b1c30]">
                            {c.author} <span className="font-normal text-[#565e74]">· {c.role}</span>
                          </span>
                          <span className="text-[10px] text-[#565e74]">{c.time}</span>
                        </div>
                        <p className="text-[#0b1c30] leading-relaxed">{c.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                    <input
                      type="text"
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newCommentText.trim()) {
                          setCommentsById((prev) => ({
                            ...prev,
                            [currentItem.id]: [
                              ...(prev[currentItem.id] || []),
                              {
                                id: `c-${Date.now()}`,
                                author: ROLE_LABELS[currentRole],
                                role: 'Thẩm định viên',
                                text: newCommentText.trim(),
                                time: 'Vừa xong',
                              },
                            ],
                          }));
                          setNewCommentText('');
                        }
                      }}
                      placeholder="Nhập nhận xét thẩm định..."
                      className="flex-1 h-9 px-3 rounded-xl border border-[#dce9ff] bg-[#f8f9ff] text-xs outline-none focus:border-[#004ac6]"
                    />
                    <button
                      type="button"
                      disabled={!newCommentText.trim()}
                      onClick={() => {
                        if (!newCommentText.trim()) return;
                        setCommentsById((prev) => ({
                          ...prev,
                          [currentItem.id]: [
                            ...(prev[currentItem.id] || []),
                            {
                              id: `c-${Date.now()}`,
                              author: ROLE_LABELS[currentRole],
                              role: 'Thẩm định viên',
                              text: newCommentText.trim(),
                              time: 'Vừa xong',
                            },
                          ],
                        }));
                        setNewCommentText('');
                      }}
                      className="px-3.5 h-9 rounded-xl bg-[#004ac6] hover:bg-[#003ea8] disabled:opacity-45 text-white font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Gửi bình luận
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: Approval Process, Quality Checklist, Actions */}
        <div className="xl:col-span-3 space-y-3.5">
          {/* Quy trình phê duyệt */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3 text-xs">
            <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2">
              Quy trình phê duyệt
            </h4>

            <div className="space-y-3">
              {/* Step 1 */}
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <div className="font-semibold text-slate-800">Người gửi nội dung</div>
                  <div className="text-[11px] text-slate-500">{currentItem?.author}</div>
                  <div className="text-[10px] text-slate-400">{currentItem?.submittedAt}</div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-[#004ac6] text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <div className="font-semibold text-[#004ac6]">Phê duyệt bởi</div>
                  <div className="text-[11px] text-[#0b1c30] font-medium">{ROLE_LABELS[currentRole]}</div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <div className="font-semibold text-slate-500">Xuất bản</div>
                  <div className="text-[11px] text-slate-400">Vào thư viện tri thức</div>
                </div>
              </div>
            </div>
          </div>

          {/* Đánh giá chất lượng */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3 text-xs">
            <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2">
              Đánh giá chất lượng
            </h4>

            {/* 5-Star Rating */}
            <div className="flex items-center gap-1.5 justify-center py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Checklist */}
            <div className="space-y-1.5 text-slate-700 text-[11px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.clearAndFull}
                  onChange={(e) =>
                    setChecklist({ ...checklist, clearAndFull: e.target.checked })
                  }
                  className="rounded text-emerald-600"
                />
                <span>Nội dung rõ ràng, đầy đủ</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.safeAndFeasible}
                  onChange={(e) =>
                    setChecklist({ ...checklist, safeAndFeasible: e.target.checked })
                  }
                  className="rounded text-emerald-600"
                />
                <span>Giải pháp phù hợp, an toàn</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.evidenceAttached}
                  onChange={(e) =>
                    setChecklist({ ...checklist, evidenceAttached: e.target.checked })
                  }
                  className="rounded text-emerald-600"
                />
                <span>Hình ảnh / tài liệu minh họa</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.practicalUsability}
                  onChange={(e) =>
                    setChecklist({ ...checklist, practicalUsability: e.target.checked })
                  }
                  className="rounded text-emerald-600"
                />
                <span>Có thể áp dụng thực tế</span>
              </label>
            </div>

            <textarea
              rows={2}
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="Ghi chú thẩm định của chuyên gia..."
              className="w-full p-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500"
            />

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={handleApprove}
                disabled={!canReview || !currentItem}
                className="w-full py-2.5 bg-[#10b981] hover:bg-[#059669] disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Phê duyệt & Xuất bản</span>
              </button>

              <button
                onClick={handleRequestEdit}
                disabled={!canReview || !currentItem}
                className="w-full py-2 bg-white hover:bg-[#eff4ff] disabled:opacity-45 disabled:cursor-not-allowed text-[#004ac6] border border-[#004ac6] font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Yêu cầu chỉnh sửa</span>
              </button>

              <button
                onClick={handleReject}
                disabled={!canReview || !currentItem}
                className="w-full py-2 bg-red-50 hover:bg-red-100 disabled:opacity-45 disabled:cursor-not-allowed text-red-600 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Từ chối</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
