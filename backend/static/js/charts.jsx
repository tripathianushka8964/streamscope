/**
 * Reusable React Chart.js component wrapper.
 * Automatically creates, updates, and destroys the Chart.js instance when props change.
 */
window.ChartCanvas = function ChartCanvas({ type, data, options, className = "" }) {
  const canvasRef = React.useRef(null);
  const chartRef = React.useRef(null);

  React.useEffect(() => {
    if (!canvasRef.current || !window.Chart) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new window.Chart(canvasRef.current.getContext("2d"), {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...options,
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [type, data, options]);

  return (
    <div className={`chart-box ${className}`}>
      <canvas ref={canvasRef} />
    </div>
  );
};

// Shared dark-theme axis & legend defaults for Chart.js
window.CHART_DEFAULTS = {
  textColor: "#9ca3af",
  gridColor: "rgba(255, 255, 255, 0.06)",
  tooltipBg: "#181822",
  tooltipBorder: "#323246",
};
