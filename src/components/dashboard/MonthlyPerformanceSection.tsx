import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Department, EDocument } from '../../types';
import { MONTHLY_PERFORMANCE_DATA } from '../../data/mockData';
import { useTranslation } from '../../i18n';

interface MonthlyPerformanceSectionProps {
  documents: EDocument[];
  departments: Department[];
  selectedMonth: number | 'all';
  selectedDept: string;
  loading: boolean;
}

const CAT_COLORS = ['#1E4FD8', '#F59E0B', '#22A06B'];

export const MonthlyPerformanceSection: React.FC<MonthlyPerformanceSectionProps> = ({
  documents,
  departments,
  selectedMonth,
  selectedDept,
  loading,
}) => {
  const { language, t, formatMonthShort, formatNumber } = useTranslation();
  const [rangeMonths, setRangeMonths] = useState<6 | 12>(6);

  const deptFactor = selectedDept === 'all' ? 1 : 0.24;

  const comboData = MONTHLY_PERFORMANCE_DATA.slice(0, rangeMonths).map((m) => ({
    label: formatMonthShort(m.monthNum),
    incoming: Math.max(1, Math.round(m.incoming * deptFactor)),
    outgoing: Math.max(1, Math.round(m.outgoing * deptFactor)),
    internal: Math.max(1, Math.round(m.internal * deptFactor)),
    avgDays: m.avgDays,
  }));

  const activeMonthRow =
    selectedMonth === 'all'
      ? MONTHLY_PERFORMANCE_DATA[5]
      : MONTHLY_PERFORMANCE_DATA.find((m) => m.monthNum === selectedMonth) ||
        MONTHLY_PERFORMANCE_DATA[5];

  const avgDays = activeMonthRow.avgDays;
  const completedCount = documents.filter(
    (d) => d.status === 'completed' || d.status === 'archived'
  ).length;
  const overdueCount = documents.filter(
    (d) => (d.status === 'pending' || d.status === 'in_review') && d.daysPending > 3
  ).length;
  const onTimeRate =
    documents.length > 0
      ? Math.min(99.2, Math.max(68, ((documents.length - overdueCount) / documents.length) * 100))
      : 91.4;
  const overdueRate = documents.length > 0 ? (overdueCount / documents.length) * 100 : 0;
  const processedThisMonth = Math.max(
    completedCount,
    Math.round(activeMonthRow.completed * deptFactor)
  );

  const donutData = [
    {
      name: t.dashboard.incoming,
      value: documents.filter((d) => d.box === 'inbox').length,
    },
    {
      name: t.dashboard.outgoing,
      value: documents.filter((d) => d.box === 'outbox').length,
    },
    {
      name: t.dashboard.internal,
      value: documents.filter((d) => d.box === 'internal').length,
    },
  ];

  const deptRanking = departments
    .map((dept, idx) => {
      const handled = documents.filter((d) => d.departmentId === dept.id).length;
      const baseVolume = Math.max(handled, 14 + ((idx * 7) % 15));
      const deptAvg = Number((1.4 + ((idx * 3) % 9) * 0.15).toFixed(1));
      return {
        id: dept.id,
        code: dept.code,
        name: dept.name[language],
        handled: selectedDept === 'all' ? baseVolume : handled,
        avgTime: deptAvg,
      };
    })
    .sort((a, b) => b.handled - a.handled)
    .slice(0, 5);

  return (
    <section className="space-y-5">
      {/* KPI Row (4 Performance Metrics) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.avgApprovalTime}</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {formatNumber(avgDays, 1)} {t.common.days}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#15803D] tabular-nums">
            ▼ -0.3 {t.common.days} {t.dashboard.vsLastMonth}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.onTimeRate}</p>
          <p className="mt-1.5 text-2xl font-bold text-[#15803D] tabular-nums">
            {formatNumber(onTimeRate, 1)}%
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
            ▲ +2.4% {t.dashboard.slaCompliance}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.overdueRate}</p>
          <p className="mt-1.5 text-2xl font-bold text-[#B45309] tabular-nums">
            {formatNumber(overdueRate, 1)}%
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
            {formatNumber(overdueCount)} {t.dashboard.itemsOver3Days} {t.common.days}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.processedMonth}</p>
          <p className="mt-1.5 text-2xl font-bold text-[#1E4FD8] tabular-nums">
            {formatNumber(processedThisMonth)}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#1E4FD8] tabular-nums">
            ▲ +11.8% {t.dashboard.throughputTrend}
          </p>
        </div>
      </div>

      {/* Main Combo Chart + Right Donut & Top 5 Departments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Line / Bar Combo Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.dashboard.monthlyPerf}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#1E4FD8]" />
                  {t.dashboard.incoming}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#F59E0B]" />
                  {t.dashboard.outgoing}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#22A06B]" />
                  {t.dashboard.internal}
                </span>
              </div>
            </div>

            {/* 6 / 12 Months Toggle */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {([6, 12] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setRangeMonths(m)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    rangeMonths === m
                      ? 'bg-white text-[#1E4FD8] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {m === 6 ? t.dashboard.months6 : t.dashboard.months12}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-[290px] w-full bg-slate-100 rounded-xl animate-pulse" />
          ) : (
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={comboData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={34}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="incoming"
                    name={t.dashboard.incoming}
                    fill="#1E4FD8"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="outgoing"
                    name={t.dashboard.outgoing}
                    fill="#F59E0B"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={22}
                  />
                  <Line
                    type="monotone"
                    dataKey="internal"
                    name={t.dashboard.internal}
                    stroke="#22A06B"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#22A06B', strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right Stack: Donut Chart + Top 5 Departments */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-5">
          {/* Category Split Donut */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">{t.dashboard.categorySplitTitle}</h3>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
              <div className="h-[155px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {donutData.map((_, i) => (
                        <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5">
                {donutData.map((d, i) => {
                  const totalSum = donutData.reduce((s, x) => s + x.value, 0) || 1;
                  const pct = Math.round((d.value / totalSum) * 100);
                  return (
                    <div key={d.name} className="flex items-center justify-between text-xs gap-2">
                      <span className="inline-flex items-center gap-2 text-slate-700 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: CAT_COLORS[i] }}
                        />
                        <span className="truncate font-medium">{d.name}</span>
                      </span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                        {formatNumber(d.value)} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Top 5 Departments Ranking Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">{t.dashboard.topDepts}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
                    <th className="py-2.5 px-4 font-semibold">#</th>
                    <th className="py-2.5 px-3 font-semibold">{t.documents.department}</th>
                    <th className="py-2.5 px-3 font-semibold text-right">{t.dashboard.deptColDocs}</th>
                    <th className="py-2.5 px-4 font-semibold text-right">{t.dashboard.deptColAvgTime}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deptRanking.map((dept, index) => (
                    <tr key={dept.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-400 tabular-nums">
                        0{index + 1}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800 truncate max-w-[170px]">
                        {dept.name}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#1E4FD8] tabular-nums">
                        {formatNumber(dept.handled)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-600 tabular-nums">
                        {formatNumber(dept.avgTime, 1)} {t.common.days}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
