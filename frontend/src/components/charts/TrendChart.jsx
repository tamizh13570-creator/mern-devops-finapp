import React, { useState, useMemo } from 'react';

const buildSmoothPath = (points) => {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
};

const formatAxisValue = (val) => {
  if (val >= 1000) return `₹${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(val)}`;
};

const TrendChart = ({ data = [], height = 230, metric = 'spending', currency = 'INR' }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 580;
  const padding = { top: 20, right: 20, bottom: 32, left: 52 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const { points, maxVal, defaultActiveIdx } = useMemo(() => {
    if (!data || data.length === 0) {
      return { points: [], maxVal: 1000, defaultActiveIdx: 0 };
    }

    const values = data.map((item) => {
      if (metric === 'earning') return Math.max(0, item.income || 0);
      if (metric === 'net') return Math.max(0, (item.income || 0) - (item.expense || 0));
      return Math.max(0, item.expense || 0);
    });

    const peak = Math.max(...values, 1000);
    const niceMax = Math.ceil(peak / 1000) * 1000;

    const pts = data.map((item, idx) => {
      const val = values[idx];
      const x =
        data.length === 1
          ? padding.left + chartW / 2
          : padding.left + (idx / (data.length - 1)) * chartW;
      const y = padding.top + chartH - (val / niceMax) * chartH;
      return {
        x,
        y,
        val,
        income: item.income || 0,
        expense: item.expense || 0,
        label: item.month || item.monthYear || '',
      };
    });

    let bestIdx = pts.length - 1;
    for (let i = pts.length - 1; i >= 0; i--) {
      if (pts[i].val > 0) {
        bestIdx = i;
        break;
      }
    }

    return { points: pts, maxVal: niceMax, defaultActiveIdx: bestIdx };
  }, [data, metric, chartW, chartH, padding.left, padding.top]);

  if (!data || data.length === 0) {
    return (
      <div
        className="d-flex align-items-center justify-content-center text-muted small"
        style={{ height: `${height}px` }}
      >
        No historical trends available
      </div>
    );
  }

  const linePath = buildSmoothPath(points);
  const firstPt = points[0];
  const lastPt = points[points.length - 1];
  const areaPath = `${linePath} L ${lastPt.x} ${padding.top + chartH} L ${firstPt.x} ${padding.top + chartH} Z`;

  const activeIdx = hoveredIdx !== null ? hoveredIdx : defaultActiveIdx;
  const activePt = points[activeIdx] || lastPt;

  const gridLines = [0, 1, 2, 3].map((step) => {
    const y = padding.top + (chartH / 3) * step;
    const val = maxVal - (maxVal / 3) * step;
    return { y, val };
  });

  const strokeColor = metric === 'earning' ? '#34d399' : metric === 'net' ? '#38bdf8' : '#10f2a0';

  return (
    <div className="position-relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-100 d-block"
        style={{ height: 'auto', maxHeight: `${height}px`, overflow: 'visible' }}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="emeraldSplineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </linearGradient>
          <filter id="emeraldSplineGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Dotted Horizontal Grid Lines */}
        {gridLines.map((g, idx) => (
          <g key={idx}>
            <line
              x1={padding.left}
              y1={g.y}
              x2={width - padding.right}
              y2={g.y}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeDasharray="2 4"
            />
            <text
              x={padding.left - 10}
              y={g.y + 4}
              textAnchor="end"
              fill="#707a8f"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              {formatAxisValue(g.val)}
            </text>
          </g>
        ))}

        {/* Vertical Crosshair on Active Point */}
        <line
          x1={activePt.x}
          y1={padding.top}
          x2={activePt.x}
          y2={padding.top + chartH}
          stroke="rgba(255, 255, 255, 0.22)"
          strokeDasharray="3 4"
        />

        {/* Soft Gradient Area Fill */}
        <path d={areaPath} fill="url(#emeraldSplineFill)" />

        {/* Glowing Smooth Spline Line */}
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          filter="url(#emeraldSplineGlow)"
        />

        {/* X-Axis Labels + Interactive Hit Zones */}
        {points.map((pt, idx) => {
          const isCurrent = idx === activeIdx;
          const hitW = chartW / Math.max(points.length, 1);
          return (
            <g key={idx}>
              <text
                x={pt.x}
                y={height - 8}
                textAnchor="middle"
                fill={isCurrent ? '#ffffff' : '#707a8f'}
                fontWeight={isCurrent ? '700' : '500'}
                fontSize="11.5"
                fontFamily="DM Sans, sans-serif"
              >
                {pt.label}
              </text>
              <rect
                x={pt.x - hitW / 2}
                y={padding.top}
                width={hitW}
                height={chartH + 22}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(idx)}
              />
            </g>
          );
        })}

        {/* Highlighted Warm Yellow Focal Point */}
        <circle cx={activePt.x} cy={activePt.y} r="9" fill="rgba(253, 224, 71, 0.22)" />
        <circle
          cx={activePt.x}
          cy={activePt.y}
          r="5"
          fill="#fde047"
          stroke="#0b101b"
          strokeWidth="2"
        />
      </svg>

      {/* Subtle Floating Readout Pill */}
      <div
        className="d-flex align-items-center justify-content-between mt-1 px-2 small"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span className="fw-semibold text-white">{activePt.label}</span>
        <div className="d-flex align-items-center gap-3 mono-num" style={{ fontSize: '0.78rem' }}>
          <span style={{ color: '#34d399' }}>
            In: {currency === 'INR' ? '₹' : `${currency} `}
            {activePt.income.toLocaleString('en-IN')}
          </span>
          <span style={{ color: '#fb7185' }}>
            Out: {currency === 'INR' ? '₹' : `${currency} `}
            {activePt.expense.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TrendChart;
