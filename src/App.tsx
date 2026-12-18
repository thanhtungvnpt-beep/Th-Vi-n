/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Header, HeaderNotificationItem } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { IncidentModule } from './components/modules/IncidentModule';
import { ImprovementModule } from './components/modules/ImprovementModule';
import { AnalyticsModule } from './components/modules/AnalyticsModule';
import { CommunityModule } from './components/modules/CommunityModule';
import { AISearchModule } from './components/modules/AISearchModule';
import { ApprovalModule } from './components/modules/ApprovalModule';
import { RankingModule } from './components/modules/RankingModule';
import { DocumentModule } from './components/modules/DocumentModule';
import { MobileFieldModule } from './components/modules/MobileFieldModule';
import { LifecycleModule } from './components/modules/LifecycleModule';
import { NewIncidentModal } from './components/NewIncidentModal';
import { AIChatBox } from './components/AIChatBox';

import {
  CURRENT_USER,
  INCIDENTS_DATA,
  IMPROVEMENTS_DATA,
  DISCUSSIONS_DATA,
  TECHNICAL_DOCUMENTS_DATA,
  VENDOR_RANKINGS_DATA,
  INDIVIDUAL_RANKINGS_DATA,
  APPROVAL_QUEUE_DATA,
  LIFECYCLE_CASES_DATA,
} from './data/mockData';

import {
  IncidentItem,
  ImprovementItem,
  DiscussionItem,
  TechnicalDocumentItem,
  ApprovalQueueItem,
  LifecycleCase,
  UserRole,
} from './types';

export default function App() {
  const [activeNav, setActiveNav] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [initialIncidentData, setInitialIncidentData] = useState<Partial<IncidentItem> | null>(null);
  const [currentRole, setCurrentRole] = useState<UserRole>('technical_expert');
  const [isMobileView, setIsMobileView] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('edm_smartguard_theme_mode') === 'dark';
    } catch {
      return false;
    }
  });

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('edm_smartguard_theme_mode', next ? 'dark' : 'default');
      } catch {}
      return next;
    });
  };

  // Core Data States (Single Source of Truth)
  const [incidents, setIncidents] = useState<IncidentItem[]>(INCIDENTS_DATA);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('inc-01');

  const [improvements] = useState<ImprovementItem[]>(IMPROVEMENTS_DATA);
  const [selectedImprovementId, setSelectedImprovementId] = useState<string>('imp-01');

  const [discussions] = useState<DiscussionItem[]>(DISCUSSIONS_DATA);
  const [documents] = useState<TechnicalDocumentItem[]>(TECHNICAL_DOCUMENTS_DATA);
  const [approvalQueue, setApprovalQueue] = useState<ApprovalQueueItem[]>(APPROVAL_QUEUE_DATA);
  const [approvalCounters, setApprovalCounters] = useState({
    approved: 1248,
    revision: 18,
    rejected: 6,
  });

  const [lifecycleCases, setLifecycleCases] = useState<LifecycleCase[]>(() => {
    try {
      const saved = localStorage.getItem('edm_smartguard_lifecycle_cases');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load saved cases from localStorage:', e);
    }
    return LIFECYCLE_CASES_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem('edm_smartguard_lifecycle_cases', JSON.stringify(lifecycleCases));
    } catch (e) {
      console.warn('Failed to save cases to localStorage:', e);
    }
  }, [lifecycleCases]);

  // Current selected incident
  const currentIncident =
    incidents.find((i) => i.id === selectedIncidentId) || incidents[0];

  // Live SLA alert count for Sidebar & Header notifications
  const lifecycleAlertCount = useMemo(
    () =>
      lifecycleCases.filter(
        (c) => c.slaStatus === 'overdue' || c.slaStatus === 'due_soon'
      ).length,
    [lifecycleCases]
  );

  const headerNotifications: HeaderNotificationItem[] = useMemo(() => {
    const slaItems: HeaderNotificationItem[] = lifecycleCases
      .filter((c) => c.slaStatus === 'overdue' || c.slaStatus === 'due_soon')
      .map((c) => ({
        id: `notif-lc-${c.id}`,
        title: `${c.id}: ${c.title}`,
        subtitle:
          c.slaStatus === 'overdue'
            ? `Quá hạn SLA ${Math.abs(c.slaRemainingHours)}h · ${c.equipmentId}`
            : `Sắp hết SLA (${c.slaRemainingHours}h) · ${c.equipmentId}`,
        targetTab: 'lifecycle',
        severity: c.slaStatus === 'overdue' ? 'urgent' : 'warning',
      }));

    const apprItems: HeaderNotificationItem[] = approvalQueue.map((item) => ({
      id: `notif-appr-${item.id}`,
      title: `Chờ duyệt: ${item.title}`,
      subtitle: `${item.typeText} · ${item.author} (${item.vendor})`,
      targetTab: 'approval',
      severity: item.isUrgent ? 'urgent' : 'info',
    }));

    return [...slaItems, ...apprItems];
  }, [lifecycleCases, approvalQueue]);

  // Cross-Module Handlers for Approval Actions
  const handleApproveItem = (id: string, notes?: string) => {
    const target = approvalQueue.find((item) => item.id === id);
    setApprovalQueue((prev) => prev.filter((item) => item.id !== id));
    setApprovalCounters((prev) => ({ ...prev, approved: prev.approved + 1 }));

    if (target?.linkedIncidentId) {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === target.linkedIncidentId
            ? {
                ...inc,
                status: 'confirmed',
                statusText: 'Đã xác nhận',
                author: {
                  ...inc.author,
                  confirmDate: 'Hôm nay',
                  confirmedBy: 'Ban Phê duyệt Nội dung',
                },
              }
            : inc
        )
      );
    }

    if (target?.linkedCaseId || target?.linkedIncidentId) {
      setLifecycleCases((prev) =>
        prev.map((lc) => {
          const matched =
            (target.linkedCaseId && lc.id === target.linkedCaseId) ||
            (target.linkedIncidentId && lc.incidentId === target.linkedIncidentId);
          if (!matched) return lc;
          if (lc.currentStage === 'knowledge_approval') {
            return {
              ...lc,
              currentStage: 'ai_recommendation',
              statusText: 'Đã xuất bản SOP — AI sẵn sàng trích dẫn',
              stageProgressPercent: 75,
            };
          }
          if (lc.currentStage === 'incident_capture') {
            return {
              ...lc,
              currentStage: 'technical_verification',
              statusText: 'Đã duyệt sơ bộ — Chờ xác minh kỹ thuật',
              stageProgressPercent: 35,
            };
          }
          return lc;
        })
      );
    }
  };

  const handleRequestEdit = (id: string, notes: string) => {
    const target = approvalQueue.find((item) => item.id === id);
    setApprovalCounters((prev) => ({ ...prev, revision: prev.revision + 1 }));
    setApprovalQueue((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, isUrgent: true, reviewerNotes: notes }
          : item
      )
    );
    if (target?.linkedIncidentId) {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === target.linkedIncidentId
            ? { ...inc, status: 'supplement', statusText: 'Cần bổ sung' }
            : inc
        )
      );
    }
  };

  const handleRejectItem = (id: string, notes: string) => {
    const target = approvalQueue.find((item) => item.id === id);
    setApprovalQueue((prev) => prev.filter((item) => item.id !== id));
    setApprovalCounters((prev) => ({ ...prev, rejected: prev.rejected + 1 }));

    if (target?.linkedIncidentId) {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === target.linkedIncidentId
            ? { ...inc, status: 'rejected', statusText: 'Từ chối' }
            : inc
        )
      );
    }
  };

  // Handler for creating incident (Synchronized across Incidents + Approval Queue + Lifecycle)
  const handleCreateIncident = (newInc: Partial<IncidentItem>) => {
    const timestamp = Date.now();
    const incidentId = `inc-${timestamp}`;
    const caseId = `LC-${new Date().getFullYear()}-${String(lifecycleCases.length + 143).padStart(4, '0')}`;
    const title = newInc.title || 'Sự cố mới ghi nhận';
    const code = newInc.code || 'ERR-01';
    const machineId = newInc.machineId || 'CNC-04';
    const vendor = newInc.vendor || 'Mitsubishi';
    const model = newInc.model || 'M-V800';
    const phenomenon = newInc.phenomenon?.length
      ? newInc.phenomenon
      : ['Đang cập nhật hiện tượng'];
    const rootCauses = newInc.rootCauses?.length
      ? newInc.rootCauses
      : ['Đang điều tra nguyên nhân'];
    const steps =
      newInc.steps && newInc.steps.length > 0
        ? newInc.steps
        : [
            {
              number: 1,
              title: 'Kiểm tra sơ bộ hiện trường',
              image: '/extracted/photo_step1.png',
            },
          ];

    const newItem: IncidentItem = {
      id: incidentId,
      title,
      code,
      machineId,
      vendor,
      model,
      status: 'pending',
      statusText: 'Chờ duyệt',
      likes: 1,
      commentsCount: 0,
      thumbnail: '/extracted/thumb_spindle.png',
      updatedAt: 'Hôm nay',
      views: 1,
      category: 'cnc',
      phenomenon,
      rootCauses,
      steps,
      author: {
        name: CURRENT_USER.name,
        role: CURRENT_USER.roleTitle,
        avatar: CURRENT_USER.avatar,
        postDate: 'Hôm nay',
        confirmDate: 'Chờ duyệt',
        confirmedBy: 'Đang chờ',
      },
      documents: [],
      similar: [],
    };

    const newApprovalItem: ApprovalQueueItem = {
      id: `appr-${timestamp}`,
      title,
      type: 'incident',
      typeText: 'Xử lý sự cố',
      author: CURRENT_USER.name,
      authorRole: CURRENT_USER.roleTitle,
      authorAvatar: CURRENT_USER.avatar,
      vendor,
      equipment: machineId,
      model,
      submittedAt: 'Vừa gửi',
      version: 'v1.0',
      views: 1,
      ratingsCount: 0,
      isUrgent: true,
      phenomenon,
      rootCauses,
      steps: steps.map((st, idx) => ({
        number: typeof st.number === 'number' ? st.number : idx + 1,
        title: st.title,
        image: st.image || '/extracted/photo_step1.png',
      })),
      expectedResult: 'Khôi phục thiết bị vận hành ổn định đúng ngưỡng SOP sau khi phê duyệt.',
      checklist: {
        clearAndFull: true,
        safeAndFeasible: true,
        evidenceAttached: true,
        practicalUsability: true,
      },
      ratingStars: 5,
      linkedIncidentId: incidentId,
      linkedCaseId: caseId,
    };

    const newLifecycleCase: LifecycleCase = {
      id: caseId,
      incidentId,
      title,
      equipmentId: machineId,
      model,
      vendor,
      factory: 'SEV',
      line: 'Line A',
      errorCode: code,
      category: machineId.startsWith('EDM') ? 'edm' : 'cnc',
      currentStage: 'incident_capture',
      priority: 'high',
      statusText: 'Mới tiếp nhận — Chờ phân công & duyệt',
      reportedBy: {
        name: CURRENT_USER.name,
        role: CURRENT_USER.roleTitle,
        avatar: CURRENT_USER.avatar,
        vendor: CURRENT_USER.vendor,
      },
      occurrenceTime: 'Hôm nay',
      createdDate: 'Hôm nay',
      dueDate: 'Trong 24h',
      downtimeHours: 1.5,
      slaStatus: 'on_time',
      slaRemainingHours: 24,
      slaTotalHours: 24,
      stageProgressPercent: 18,
      phenomenon,
      rootCauses,
      inspectionSteps: steps.map((st, idx) => ({
        number: typeof st.number === 'number' ? st.number : idx + 1,
        title: st.title,
        isPassed: false,
      })),
      correctiveActions: rootCauses,
      evidences: [],
    };

    setIncidents((prev) => [newItem, ...prev]);
    setSelectedIncidentId(newItem.id);
    setApprovalQueue((prev) => [newApprovalItem, ...prev]);
    setLifecycleCases((prev) => [newLifecycleCase, ...prev]);
  };

  return (
    <div
      className={`min-h-screen bg-[#091738] text-slate-800 flex flex-col font-sans select-none antialiased ${
        isDarkMode ? 'high-contrast-dark' : ''
      }`}
    >
      {/* Top Header Bar */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        isMobileView={isMobileView}
        onToggleMobileView={() => setIsMobileView(!isMobileView)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        notifications={headerNotifications}
        onNavigateTab={(tab) => setActiveNav(tab)}
      />

      {/* Main Layout Area */}
      <div className="flex flex-1 overflow-x-hidden">
        {/* Left Dark Sidebar (hidden in Mobile Field mode) */}
        {!isMobileView && (
          <Sidebar
            activeNav={activeNav}
            onSelectNav={(id) => setActiveNav(id)}
            pendingCount={approvalQueue.length}
            lifecycleAlertCount={lifecycleAlertCount}
          />
        )}

        {/* Content Canvas */}
        <main
          className={`flex-1 overflow-y-auto min-w-0 transition-all ${
            isMobileView
              ? 'bg-[#091738] p-4 flex items-center justify-center'
              : 'bg-[#f8f9ff] rounded-tl-2xl p-4 lg:p-6'
          }`}
        >
          {isMobileView ? (
            /* Dedicated Mobile Field Troubleshooting Mode */
            <MobileFieldModule
              incident={currentIncident}
              onBackToDesktop={() => setIsMobileView(false)}
            />
          ) : (
            <div className="max-w-[1580px] mx-auto space-y-3.5">
              {/* Module: Vòng đời tri thức (Knowledge Lifecycle Control Center) */}
              {activeNav === 'lifecycle' && (
                <LifecycleModule
                  currentRole={currentRole}
                  cases={lifecycleCases}
                  onUpdateCases={setLifecycleCases}
                  searchQuery={searchQuery}
                  onOpenNewIncidentModal={() => setIsModalOpen(true)}
                  onNavigateTab={(tab) => setActiveNav(tab)}
                  onSopApproved={(approvedCase) => {
                    setApprovalQueue((prev) =>
                      prev.filter((q) => q.linkedCaseId !== approvedCase.id)
                    );
                    setApprovalCounters((prev) => ({
                      ...prev,
                      approved: prev.approved + 1,
                    }));
                  }}
                />
              )}

              {/* Module 1: Xử lý sự cố (Incident Troubleshooting) */}
              {activeNav === 'incidents' && (
                <IncidentModule
                  incidents={incidents}
                  selectedId={selectedIncidentId}
                  onSelectIncident={(item) => setSelectedIncidentId(item.id)}
                  onOpenNewModal={() => setIsModalOpen(true)}
                  searchQuery={searchQuery}
                />
              )}

              {/* Module 2: Cải tiến kỹ thuật (Technical Improvement) */}
              {activeNav === 'improvement' && (
                <ImprovementModule
                  improvements={improvements}
                  selectedId={selectedImprovementId}
                  onSelect={(item) => setSelectedImprovementId(item.id)}
                  onOpenNewModal={() => setIsModalOpen(true)}
                  searchQuery={searchQuery}
                />
              )}

              {/* Module 3: Tổng hợp tri thức (Analytics & Overview) */}
              {activeNav === 'analytics' && (
                <AnalyticsModule
                  onNavigateTab={(tab) => setActiveNav(tab)}
                  onOpenNewModal={() => setIsModalOpen(true)}
                  liveStats={{
                    incidentsCount: incidents.length,
                    pendingApprovalCount: approvalQueue.length,
                    improvementsCount: improvements.length,
                    discussionsCount: discussions.length,
                    documentsCount: documents.length,
                    lifecycleCasesCount: lifecycleCases.length,
                  }}
                />
              )}

              {/* Module 4: Cộng đồng kỹ thuật (Technical Community) */}
              {activeNav === 'community' && (
                <CommunityModule
                  discussions={discussions}
                  onOpenNewModal={() => setIsModalOpen(true)}
                  searchQuery={searchQuery}
                />
              )}

              {/* Module 5: Tìm kiếm AI (AI Knowledge Search) */}
              {activeNav === 'ai-search' && (
                <AISearchModule
                  onNavigateTab={(tab) => setActiveNav(tab)}
                  globalSearchQuery={searchQuery}
                />
              )}

              {/* Module 6: Phê duyệt nội dung (Content Approval) */}
              {activeNav === 'approval' && (
                <ApprovalModule
                  queueItems={approvalQueue}
                  currentRole={currentRole}
                  searchQuery={searchQuery}
                  approvalCounters={approvalCounters}
                  onApproveItem={handleApproveItem}
                  onRequestEdit={handleRequestEdit}
                  onRejectItem={handleRejectItem}
                />
              )}

              {/* Module 7: Đóng góp & Xếp hạng (Ranking & Gamification) */}
              {activeNav === 'contributions' && (
                <RankingModule
                  currentUser={CURRENT_USER}
                  vendorRankings={VENDOR_RANKINGS_DATA}
                  individualRankings={INDIVIDUAL_RANKINGS_DATA}
                  onOpenNewModal={() => setIsModalOpen(true)}
                />
              )}

              {/* Trang chủ & Thư viện Sổ tay Thiết bị (Digital Library Home) */}
              {(activeNav === 'home' || activeNav === 'docs') && (
                <DocumentModule
                  documents={documents}
                  onOpenUploadModal={() => setIsModalOpen(true)}
                  currentRole={currentRole}
                  globalSearchQuery={searchQuery}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Creation Modal */}
      <NewIncidentModal
        isOpen={isModalOpen}
        initialData={initialIncidentData}
        onClose={() => {
          setIsModalOpen(false);
          setInitialIncidentData(null);
        }}
        onSubmit={handleCreateIncident}
      />

      {/* Industrial AI Assistant Chat Box */}
      <AIChatBox
        onNavigateTab={(tab) => setActiveNav(tab)}
        onConvertAiToIncident={(data) => {
          setInitialIncidentData(data);
          setActiveNav('incidents');
          setIsModalOpen(true);
        }}
      />
    </div>
  );
}
