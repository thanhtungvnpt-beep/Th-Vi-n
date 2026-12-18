import React from 'react';
import { ClipboardCheck, CheckCircle2, Clock, TrendingUp } from 'lucide-react';

interface HeroBannerProps {
  totalCount?: number;
  confirmedCount?: number;
  pendingCount?: number;
  applyRate?: number;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  totalCount = 0,
  confirmedCount = 0,
  pendingCount = 0,
  applyRate = 96,
}) => {
  return (
    <div className="rounded-2xl bg-[#eff4ff] border border-[#dce9ff] p-5 text-[#0b1c30]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Title and Subtitle */}
        <div className="max-w-[460px]">
          <h1 className="text-2xl font-bold tracking-tight text-[#0b1c30]">
            Thư viện xử lý sự cố
          </h1>
          <p className="text-[#565e74] text-xs font-normal mt-1.5 leading-relaxed">
            Kinh nghiệm thực tế • Nguyên nhân gốc • Quy trình kiểm tra • Giải pháp khắc phục
          </p>
        </div>

        {/* 4 Stat KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-[400px]">
          {/* Stat 1: Ca sự cố */}
          <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="w-6 h-6 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mb-1">
              <ClipboardCheck className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#0b1c30] tracking-tight leading-none mt-0.5">
              {totalCount.toLocaleString('en-US')}
            </div>
            <div className="text-[11px] text-[#565e74] font-medium mt-1">
              Ca sự cố
            </div>
          </div>

          {/* Stat 2: Đã xác nhận */}
          <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 tracking-tight leading-none mt-0.5">
              {confirmedCount.toLocaleString('en-US')}
            </div>
            <div className="text-[11px] text-[#565e74] font-medium mt-1">
              Đã xác nhận
            </div>
          </div>

          {/* Stat 3: Chờ duyệt */}
          <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-1">
              <Clock className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-amber-700 tracking-tight leading-none mt-0.5">
              {pendingCount.toLocaleString('en-US')}
            </div>
            <div className="text-[11px] text-[#565e74] font-medium mt-1">
              Chờ duyệt
            </div>
          </div>

          {/* Stat 4: Tỷ lệ áp dụng */}
          <div className="bg-white border border-[#dce9ff] rounded-xl px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="w-6 h-6 rounded-lg bg-[#eff4ff] text-[#004ac6] flex items-center justify-center mb-1">
              <TrendingUp className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#004ac6] tracking-tight leading-none mt-0.5">
              {applyRate}%
            </div>
            <div className="text-[11px] text-[#565e74] font-medium mt-1">
              Tỷ lệ xác nhận
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
