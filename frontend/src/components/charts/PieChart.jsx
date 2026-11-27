import React, { useEffect, useRef } from 'react';

const PieChart = ({ data = [], height = 230 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const logicalW = 260;
    const logicalH = height;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    canvas.style.width = `${logicalW}px`;
    canvas.style.height = `${logicalH}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, logicalW, logicalH);

    if (!data || data.length === 0) {
      ctx.fillStyle = '#71717a';
      ctx.font = '13px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No expense data for this month', logicalW / 2, logicalH / 2);
      return;
    }

    const total = data.reduce((acc, item) => acc + (item.amount || item.total || 0), 0);
    if (total === 0) {
      ctx.fillStyle = '#71717a';
      ctx.font = '13px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No expenses logged', logicalW / 2, logicalH / 2);
      return;
    }

    const centerX = logicalW / 2;
    const centerY = logicalH / 2;
    const radius = Math.min(centerX, centerY) - 14;
    const innerRadius = radius * 0.62;

    let startAngle = -0.5 * Math.PI;

    data.forEach((slice) => {
      const sliceVal = slice.amount || slice.total || 0;
      const sliceAngle = (sliceVal / total) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();

      ctx.fillStyle = slice.color || '#10b981';
      ctx.fill();

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#11131a';
      ctx.stroke();

      startAngle = endAngle;
    });

    ctx.fillStyle = '#f4f4f5';
    ctx.font = '700 18px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${data.length}`, centerX, centerY - 8);

    ctx.fillStyle = '#71717a';
    ctx.font = '500 11px DM Sans, sans-serif';
    ctx.fillText('CATEGORIES', centerX, centerY + 12);
  }, [data, height]);

  return (
    <div className="d-flex flex-column align-items-center">
      <canvas ref={canvasRef} />
      {data.length > 0 && (
        <div className="w-100 mt-3 d-flex flex-column gap-1" style={{ maxHeight: '130px', overflowY: 'auto' }}>
          {data.slice(0, 6).map((item, idx) => (
            <div
              key={idx}
              className="d-flex align-items-center justify-content-between px-2 py-1 rounded"
              style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)' }}
            >
              <div className="d-flex align-items-center gap-2 text-truncate">
                <span
                  className="d-inline-block rounded-circle flex-shrink-0"
                  style={{ width: '8px', height: '8px', backgroundColor: item.color || '#10b981' }}
                ></span>
                <span className="text-muted text-truncate">{item.name || item.icon}</span>
              </div>
              <span className="mono-num fw-semibold text-dark ms-2">
                ₹{(item.amount ?? item.totalInRupees ?? 0).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PieChart;
