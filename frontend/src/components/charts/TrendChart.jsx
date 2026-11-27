import React, { useEffect, useRef } from 'react';

const TrendChart = ({ data = [], height = 240 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const logicalW = 500;
    const logicalH = height;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, logicalW, logicalH);

    if (!data || data.length === 0) {
      ctx.fillStyle = '#71717a';
      ctx.font = '13px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No historical trends available', logicalW / 2, logicalH / 2);
      return;
    }

    const padding = { top: 20, right: 16, bottom: 34, left: 48 };
    const chartW = logicalW - padding.left - padding.right;
    const chartH = logicalH - padding.top - padding.bottom;

    const maxVal = Math.max(
      ...data.map((d) => Math.max(d.income || 0, d.expense || 0)),
      1000
    );

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(logicalW - padding.right, y);
      ctx.stroke();

      ctx.fillStyle = '#71717a';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      const labelVal = Math.round(maxVal - (maxVal / 4) * i);
      ctx.fillText(`₹${(labelVal / 1000).toFixed(0)}k`, padding.left - 8, y + 3);
    }

    const barGroupWidth = chartW / data.length;
    const barWidth = Math.min(18, barGroupWidth * 0.28);

    data.forEach((item, idx) => {
      const groupX = padding.left + idx * barGroupWidth;
      const midX = groupX + barGroupWidth / 2;

      const incomeH = ((item.income || 0) / maxVal) * chartH;
      const incomeX = midX - barWidth - 2;
      const incomeY = padding.top + chartH - incomeH;

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.roundRect(incomeX, incomeY, barWidth, incomeH, [3, 3, 0, 0]);
      ctx.fill();

      const expenseH = ((item.expense || 0) / maxVal) * chartH;
      const expenseX = midX + 2;
      const expenseY = padding.top + chartH - expenseH;

      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.roundRect(expenseX, expenseY, barWidth, expenseH, [3, 3, 0, 0]);
      ctx.fill();

      ctx.fillStyle = '#a1a1aa';
      ctx.font = '500 11px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.month || item.monthYear, midX, logicalH - 12);
    });
  }, [data, height]);

  return (
    <div>
      <div className="d-flex justify-content-end gap-3 mb-2 small">
        <div className="d-flex align-items-center gap-2">
          <span className="d-inline-block rounded-1" style={{ width: '10px', height: '10px', backgroundColor: '#10b981' }}></span>
          <span className="text-muted">Income</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="d-inline-block rounded-1" style={{ width: '10px', height: '10px', backgroundColor: '#f43f5e' }}></span>
          <span className="text-muted">Expense</span>
        </div>
      </div>
      <canvas ref={canvasRef} style={{ width: '100%', height: `${height}px` }} />
    </div>
  );
};

export default TrendChart;
