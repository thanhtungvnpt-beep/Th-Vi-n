import React, { useState, useMemo } from 'react';
import { ThumbsUp, ArrowUpDown, ChevronDown } from 'lucide-react';
import { IncidentItem } from '../types';

interface IncidentListProps {
  incidents: IncidentItem[];
  selectedId: string;
  onSelect: (incident: IncidentItem) => void;
  totalCount?: number;
}

export const IncidentList: React.FC<IncidentListProps> = ({
  incidents,
  selectedId,
  onSelect,
  totalCount,
}) => {
  const [sortBy, setSortBy] = useState<'newest' | 'likes'>('newest');

  const sortedIncidents = useMemo(() => {
    if (sortBy === 'likes') {
      return [...incidents].sort((a, b) => b.likes - a.likes);
    }
    return incidents;
  }, [incidents, sortBy]);

  const count = totalCount ?? incidents.length;

  return (
    <div className="flex flex-col gap-2.5 w-full select-none">
      {/* Header with results count and sort */}
      <div className="flex items-center justify-between px-1">
        <span className="font-bold text-xs text-[#0b1c30] tracking-tight tabular-nums">
          {count.toLocaleString('en-US')} kết quả
        </span>

        <button
          onClick={() => setSortBy((prev) => (prev === 'newest' ? 'likes' : 'newest'))}
          className="flex items-center gap-1.5 text-xs font-medium text-[#565e74] hover:text-[#0b1c30] bg-white border border-[#dce9ff] rounded-lg px-2 py-1 shadow-2xs cursor-pointer"
        >
          <ArrowUpDown className="w-3 h-3 text-[#565e74]" />
          <span>{sortBy === 'newest' ? 'Mới nhất' : 'Nhiều hữu ích'}</span>
          <ChevronDown className="w-3 h-3 text-[#565e74]" />
        </button>
      </div>

      {/* Cards List */}
      <div className="space-y-2">
        {sortedIncidents.length === 0 ? (
          <div className="p-6 bg-white rounded-xl border border-[#dce9ff] text-center text-xs text-[#565e74]">
            Không có ca sự cố phù hợp với bộ lọc hoặc từ khóa hiện tại.
          </div>
        ) : (
          sortedIncidents.map((item) => {
            const isSelected = item.id === selectedId;

            return (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                className={`p-2.5 rounded-xl transition-all duration-150 cursor-pointer flex gap-2.5 relative ${
                  isSelected
                    ? 'bg-white border-2 border-[#004ac6] shadow-md shadow-blue-500/10'
                    : 'bg-white border border-[#dce9ff] hover:border-[#004ac6]/50 hover:shadow-xs'
                }`}
              >
                {/* Thumbnail */}
                <div className="w-[62px] h-[50px] rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-[#dce9ff]">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-[12px] text-[#0b1c30] leading-tight truncate">
                      {item.title}
                    </h4>
                    <div className="text-[10px] text-[#004ac6] font-medium leading-tight mt-1 truncate">
                      {item.machineId} | {item.vendor}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    {/* Status Badge */}
                    <span
                      className={`text-[9px] font-semibold px-2 py-0.5 rounded-full inline-block ${
                        item.status === 'confirmed'
                          ? 'bg-[#10b981] text-white'
                          : item.status === 'pending'
                          ? 'bg-[#f59e0b] text-white'
                          : item.status === 'supplement'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {item.statusText}
                    </span>

                    {/* Likes / Popularity */}
                    <div className="flex items-center gap-1 text-[10px] text-[#565e74] font-medium tabular-nums">
                      <ThumbsUp className="w-3 h-3 text-[#565e74]" />
                      <span>{item.likes}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
