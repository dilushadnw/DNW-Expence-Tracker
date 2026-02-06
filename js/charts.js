// ===================================
// Charts Module - Visual Data Representation
// ===================================

class ChartManager {
  constructor() {
    this.charts = {};
    this.colors = {
      primary: "rgba(124, 58, 237, 1)",
      primaryLight: "rgba(124, 58, 237, 0.2)",
      secondary: "rgba(0, 191, 255, 1)",
      success: "rgba(34, 197, 94, 1)",
      warning: "rgba(234, 179, 8, 1)",
      danger: "rgba(239, 68, 68, 1)",
      categories: [
        "rgba(124, 58, 237, 0.8)",
        "rgba(0, 191, 255, 0.8)",
        "rgba(34, 197, 94, 0.8)",
        "rgba(234, 179, 8, 0.8)",
        "rgba(239, 68, 68, 0.8)",
        "rgba(168, 85, 247, 0.8)",
        "rgba(236, 72, 153, 0.8)",
        "rgba(251, 146, 60, 0.8)",
        "rgba(14, 165, 233, 0.8)",
      ],
    };
  }

  // ===================================
  // Chart Creation Methods
  // ===================================

  createTrendChart(canvasId, data, period = "month") {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    // Destroy existing chart if it exists
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }

    // Prepare data
    const trend = analytics.getExpenseTrend(period);
    const labels = trend.map((item) => this.formatDateLabel(item.date, period));
    const values = trend.map((item) => item.amount);

    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, this.colors.primaryLight);
    gradient.addColorStop(1, "rgba(124, 58, 237, 0)");

    this.charts[canvasId] = this.drawLineChart(ctx, {
      labels,
      datasets: [
        {
          label: "Daily Expenses",
          data: values,
          borderColor: this.colors.primary,
          backgroundColor: gradient,
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: this.colors.primary,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        },
      ],
    });
  }

  createCategoryChart(canvasId, period = "month") {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    // Destroy existing chart if it exists
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }

    // Prepare data
    const categoryData = analytics.getExpensesByCategory(period);
    const labels = Object.keys(categoryData);
    const values = Object.values(categoryData);

    if (labels.length === 0) {
      this.drawEmptyState(ctx, "No expenses to display");
      return;
    }

    this.charts[canvasId] = this.drawDoughnutChart(ctx, {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: this.colors.categories.slice(0, labels.length),
          borderColor: "#0f0f0f",
          borderWidth: 2,
          hoverOffset: 10,
        },
      ],
    });
  }

  createReportChart(canvasId, reportType = "monthly") {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    // Destroy existing chart if it exists
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }

    const report = analytics.generateReport(reportType);

    if (reportType === "yearly") {
      // Monthly trend for yearly report
      const labels = report.monthlyTrend.map((item) =>
        this.formatMonthLabel(item.month),
      );
      const values = report.monthlyTrend.map((item) => item.amount);

      this.charts[canvasId] = this.drawBarChart(ctx, {
        labels,
        datasets: [
          {
            label: "Monthly Expenses",
            data: values,
            backgroundColor: this.colors.primary,
            borderRadius: 8,
            hoverBackgroundColor: this.colors.secondary,
          },
        ],
      });
    } else {
      // Daily trend for weekly/monthly reports
      const labels = report.trend.map((item) =>
        this.formatDateLabel(item.date, reportType),
      );
      const values = report.trend.map((item) => item.amount);

      this.charts[canvasId] = this.drawBarChart(ctx, {
        labels,
        datasets: [
          {
            label: "Daily Expenses",
            data: values,
            backgroundColor: this.colors.primary,
            borderRadius: 8,
            hoverBackgroundColor: this.colors.secondary,
          },
        ],
      });
    }
  }

  // ===================================
  // Drawing Methods (Canvas-based)
  // ===================================

  drawLineChart(ctx, data) {
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (!data.datasets[0].data.length) {
      this.drawEmptyState(ctx, "No data available");
      return null;
    }

    const values = data.datasets[0].data;
    const maxValue = Math.max(...values, 1);
    const minValue = Math.min(...values, 0);
    const range = maxValue - minValue || 1;

    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const stepX = chartWidth / (values.length - 1 || 1);

    // Draw grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw area fill
    ctx.fillStyle = data.datasets[0].backgroundColor;
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);

    values.forEach((value, index) => {
      const x = padding + stepX * index;
      const y = height - padding - ((value - minValue) / range) * chartHeight;
      if (index === 0) {
        ctx.lineTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.lineTo(width - padding, height - padding);
    ctx.closePath();
    ctx.fill();

    // Draw line
    ctx.strokeStyle = data.datasets[0].borderColor;
    ctx.lineWidth = data.datasets[0].borderWidth;
    ctx.beginPath();

    values.forEach((value, index) => {
      const x = padding + stepX * index;
      const y = height - padding - ((value - minValue) / range) * chartHeight;
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw points
    values.forEach((value, index) => {
      const x = padding + stepX * index;
      const y = height - padding - ((value - minValue) / range) * chartHeight;

      ctx.fillStyle = data.datasets[0].pointBorderColor;
      ctx.beginPath();
      ctx.arc(x, y, data.datasets[0].pointRadius + 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = data.datasets[0].pointBackgroundColor;
      ctx.beginPath();
      ctx.arc(x, y, data.datasets[0].pointRadius, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw labels
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.font = "11px Inter";
    ctx.textAlign = "center";

    data.labels.forEach((label, index) => {
      if (index % Math.ceil(data.labels.length / 7) === 0) {
        const x = padding + stepX * index;
        ctx.fillText(label, x, height - 10);
      }
    });

    return { destroy: () => ctx.clearRect(0, 0, width, height) };
  }

  drawDoughnutChart(ctx, data) {
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;
    const innerRadius = radius * 0.6;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    const total = data.datasets[0].data.reduce((sum, val) => sum + val, 0);
    let currentAngle = -Math.PI / 2;

    // Draw segments
    data.datasets[0].data.forEach((value, index) => {
      const sliceAngle = (value / total) * Math.PI * 2;

      ctx.fillStyle = data.datasets[0].backgroundColor[index];
      ctx.beginPath();
      ctx.arc(
        centerX,
        centerY,
        radius,
        currentAngle,
        currentAngle + sliceAngle,
      );
      ctx.arc(
        centerX,
        centerY,
        innerRadius,
        currentAngle + sliceAngle,
        currentAngle,
        true,
      );
      ctx.closePath();
      ctx.fill();

      // Draw border
      ctx.strokeStyle = data.datasets[0].borderColor;
      ctx.lineWidth = data.datasets[0].borderWidth;
      ctx.stroke();

      currentAngle += sliceAngle;
    });

    // Draw center circle
    ctx.fillStyle = "#0f0f0f";
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.fill();

    // Draw total in center
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.font = "bold 24px Inter";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`$${total.toFixed(0)}`, centerX, centerY - 10);

    ctx.font = "12px Inter";
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.fillText("Total", centerX, centerY + 15);

    // Draw legend
    const legendX = 20;
    let legendY = height - data.labels.length * 25 - 10;

    ctx.textAlign = "left";
    ctx.font = "12px Inter";

    data.labels.forEach((label, index) => {
      const value = data.datasets[0].data[index];
      const percentage = ((value / total) * 100).toFixed(1);

      // Color box
      ctx.fillStyle = data.datasets[0].backgroundColor[index];
      ctx.fillRect(legendX, legendY, 12, 12);

      // Label
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.fillText(
        `${label}: $${value.toFixed(0)} (${percentage}%)`,
        legendX + 20,
        legendY + 9,
      );

      legendY += 25;
    });

    return { destroy: () => ctx.clearRect(0, 0, width, height) };
  }

  drawBarChart(ctx, data) {
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (!data.datasets[0].data.length) {
      this.drawEmptyState(ctx, "No data available");
      return null;
    }

    const values = data.datasets[0].data;
    const maxValue = Math.max(...values, 1);

    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const barWidth = (chartWidth / values.length) * 0.7;
    const barSpacing = chartWidth / values.length;

    // Draw grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw bars
    values.forEach((value, index) => {
      const barHeight = (value / maxValue) * chartHeight;
      const x = padding + barSpacing * index + (barSpacing - barWidth) / 2;
      const y = height - padding - barHeight;

      // Create gradient for bar
      const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
      gradient.addColorStop(0, data.datasets[0].backgroundColor);
      gradient.addColorStop(1, data.datasets[0].hoverBackgroundColor);

      ctx.fillStyle = gradient;
      this.roundRect(
        ctx,
        x,
        y,
        barWidth,
        barHeight,
        data.datasets[0].borderRadius,
      );
      ctx.fill();

      // Draw value on top of bar
      if (value > 0) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.font = "11px Inter";
        ctx.textAlign = "center";
        ctx.fillText(`$${value.toFixed(0)}`, x + barWidth / 2, y - 5);
      }
    });

    // Draw labels
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.font = "11px Inter";
    ctx.textAlign = "center";

    data.labels.forEach((label, index) => {
      const x = padding + barSpacing * index + barSpacing / 2;
      ctx.save();
      ctx.translate(x, height - 10);
      ctx.rotate(-Math.PI / 4);
      ctx.fillText(label, 0, 0);
      ctx.restore();
    });

    return { destroy: () => ctx.clearRect(0, 0, width, height) };
  }

  drawEmptyState(ctx, message) {
    const canvas = ctx.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.font = "14px Inter";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
  }

  // ===================================
  // Utility Methods
  // ===================================

  roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  formatDateLabel(dateStr, period) {
    const date = new Date(dateStr);
    if (period === "week") {
      return date.toLocaleDateString("en-US", { weekday: "short" });
    } else if (period === "month") {
      return date.getDate().toString();
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  formatMonthLabel(monthStr) {
    const [year, month] = monthStr.split("-");
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString("en-US", { month: "short" });
  }

  updateAllCharts(period = "month") {
    this.createTrendChart("trend-chart", null, period);
    this.createCategoryChart("category-chart", period);
  }

  destroyAllCharts() {
    Object.values(this.charts).forEach((chart) => {
      if (chart && chart.destroy) {
        chart.destroy();
      }
    });
    this.charts = {};
  }
}

// Create global chart manager instance
const chartManager = new ChartManager();
