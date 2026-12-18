import React, { useState, useMemo } from 'react';
import { HeroBanner } from '../HeroBanner';
import { CategoryBar } from '../CategoryBar';
import { FilterPanel } from '../FilterPanel';
import { IncidentList } from '../IncidentList';
import { IncidentDetail } from '../IncidentDetail';
import { RightSidebar } from '../RightSidebar';
import { IncidentItem } from '../../types';

interface IncidentModuleProps {
  incidents: IncidentItem[];
  selectedId: string;
  onSelectIncident: (item: IncidentItem) => void;
  onOpenNewModal: () => void;
  searchQuery: string;
}

export const IncidentModule: React.FC<IncidentModuleProps> = ({
  incidents,
  selectedId,
  onSelectIncident,
  onOpenNewModal,
  searchQuery,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filters, setFilters] = useState<{
    keyword: string;
    vendor: string;
    model: string;
    errorCode: string;
    phenomenon: string;
    statuses: string[];
  }>({
    keyword: '',
    vendor: 'Tất cả',
    model: 'Tất cả',
    errorCode: '',
    phenomenon: 'Tất cả',
    statuses: ['confirmed', 'pending', 'supplement'],
  });

  const stats = useMemo(() => {
    const totalCount = incidents.length;
    const confirmedCount = incidents.filter((i) => i.status === 'confirmed').length;
    const pendingCount = incidents.filter((i) => i.status === 'pending').length;
    const supplementCount = incidents.filter((i) => i.status === 'supplement').length;
    const rejectedCount = incidents.filter((i) => i.status === 'rejected').length;
    const applyRate = totalCount > 0 ? Math.round((confirmedCount / totalCount) * 100) : 0;

    return {
      totalCount,
      confirmedCount,
      pendingCount,
      supplementCount,
      rejectedCount,
      applyRate,
      categoryCounts: {
        all: totalCount,
        edm: incidents.filter((i) => i.category === 'edm').length,
        cnc: incidents.filter((i) => i.category === 'cnc').length,
        robot: incidents.filter((i) => i.category === 'robot').length,
        auxiliary: incidents.filter((i) => i.category === 'auxiliary').length,
      },
    };
  }, [incidents]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.title.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          item.machineId.toLowerCase().includes(q) ||
          item.vendor.toLowerCase().includes(q) ||
          item.model.toLowerCase().includes(q);
        if (!matches) return false;
      }

      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      if (filters.keyword.trim()) {
        const k = filters.keyword.toLowerCase();
        if (
          !item.title.toLowerCase().includes(k) &&
          !item.code.toLowerCase().includes(k) &&
          !item.machineId.toLowerCase().includes(k) &&
          !item.phenomenon.some((p) => p.toLowerCase().includes(k))
        ) {
          return false;
        }
      }

      if (filters.vendor !== 'Tất cả' && item.vendor !== filters.vendor) return false;
      if (filters.model !== 'Tất cả' && item.model !== filters.model) return false;
      if (filters.errorCode.trim() && !item.code.toLowerCase().includes(filters.errorCode.toLowerCase())) {
        return false;
      }
      if (filters.phenomenon !== 'Tất cả') {
        const phen = filters.phenomenon.toLowerCase();
        const hasPhen =
          item.title.toLowerCase().includes(phen) ||
          item.phenomenon.some((p) => p.toLowerCase().includes(phen));
        if (!hasPhen) return false;
      }
      if (filters.statuses.length > 0 && !filters.statuses.includes(item.status)) {
        return false;
      }

      return true;
    });
  }, [incidents, searchQuery, selectedCategory, filters]);

  const currentIncident = useMemo(() => {
    return (
      filteredIncidents.find((i) => i.id === selectedId) ||
      filteredIncidents[0] ||
      incidents.find((i) => i.id === selectedId) ||
      incidents[0]
    );
  }, [incidents, selectedId, filteredIncidents]);

  return (
    <div className="space-y-3.5 select-none">
      {/* Hero Banner */}
      <HeroBanner
        totalCount={stats.totalCount}
        confirmedCount={stats.confirmedCount}
        pendingCount={stats.pendingCount}
        applyRate={stats.applyRate}
      />

      {/* Category Pills & Post Button */}
      <CategoryBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onOpenNewModal={onOpenNewModal}
        counts={stats.categoryCounts}
      />

      {/* 4-Column Core Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Col 1: Bộ lọc tìm kiếm */}
        <div className="xl:col-span-2">
          <FilterPanel
            statusCounts={{
              confirmed: stats.confirmedCount,
              pending: stats.pendingCount,
              supplement: stats.supplementCount,
              rejected: stats.rejectedCount,
            }}
            onSearch={(newFilters) => setFilters(newFilters)}
            onReset={() =>
              setFilters({
                keyword: '',
                vendor: 'Tất cả',
                model: 'Tất cả',
                errorCode: '',
                phenomenon: 'Tất cả',
                statuses: ['confirmed', 'pending', 'supplement'],
              })
            }
          />
        </div>

        {/* Col 2: Danh sách ca sự cố */}
        <div className="xl:col-span-2">
          <IncidentList
            incidents={filteredIncidents}
            selectedId={currentIncident?.id || ''}
            onSelect={onSelectIncident}
            totalCount={filteredIncidents.length}
          />
        </div>

        {/* Col 3: Chi tiết ca sự cố */}
        <div className="xl:col-span-6">
          <IncidentDetail incident={currentIncident} />
        </div>

        {/* Col 4: Right Sidebar Widgets */}
        <div className="xl:col-span-2">
          <RightSidebar
            incident={currentIncident}
            onSelectSimilar={(simId) => {
              const found = incidents.find((i) => i.id === simId);
              if (found) onSelectIncident(found);
            }}
          />
        </div>
      </div>
    </div>
  );
};
