// ===================================
// Analytics Module - Data Analysis & Reporting
// ===================================

class AnalyticsEngine {
  constructor(storageManager) {
    this.storage = storageManager;
  }

  // ===================================
  // Date Utilities
  // ===================================

  getDateRange(period) {
    const now = new Date();
    const ranges = {
      week: {
        start: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7),
        end: now,
      },
      month: {
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      },
      year: {
        start: new Date(now.getFullYear(), 0, 1),
        end: new Date(now.getFullYear(), 11, 31),
      },
    };

    return ranges[period] || ranges.month;
  }

  formatDate(date) {
    return new Date(date).toISOString().split("T")[0];
  }

  // ===================================
  // Expense Analysis
  // ===================================

  getTotalExpenses(period = "month") {
    const range = this.getDateRange(period);
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  getExpensesByCategory(period = "month") {
    const range = this.getDateRange(period);
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    const categoryTotals = {};
    expenses.forEach((expense) => {
      if (!categoryTotals[expense.category]) {
        categoryTotals[expense.category] = 0;
      }
      categoryTotals[expense.category] += expense.amount;
    });

    return categoryTotals;
  }

  getTopCategories(period = "month", limit = 5) {
    const categoryTotals = this.getExpensesByCategory(period);
    const sorted = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    return sorted.map(([category, amount]) => ({ category, amount }));
  }

  getExpenseTrend(period = "month") {
    const range = this.getDateRange(period);
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    // Group by date
    const dailyTotals = {};
    expenses.forEach((expense) => {
      const date = expense.date;
      if (!dailyTotals[date]) {
        dailyTotals[date] = 0;
      }
      dailyTotals[date] += expense.amount;
    });

    // Convert to array and sort by date
    return Object.entries(dailyTotals)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  // ===================================
  // Budget Analysis
  // ===================================

  getBudgetStatus(category, period = "month") {
    const budget = this.storage.getBudgetByCategory(category);
    if (!budget) return null;

    const range = this.getDateRange(period);
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
      category: category,
    });

    const spent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const percentage = (spent / budget.amount) * 100;
    const remaining = budget.amount - spent;

    return {
      category,
      budget: budget.amount,
      spent,
      remaining,
      percentage: Math.min(percentage, 100),
      isOverBudget: spent > budget.amount,
      isNearLimit: percentage >= budget.alertThreshold,
    };
  }

  getAllBudgetStatuses(period = "month") {
    const budgets = this.storage.getBudgets();
    return budgets.map((budget) =>
      this.getBudgetStatus(budget.category, period),
    );
  }

  getBudgetAlerts(period = "month") {
    const statuses = this.getAllBudgetStatuses(period);
    return statuses.filter(
      (status) => status.isNearLimit || status.isOverBudget,
    );
  }

  // ===================================
  // Comparative Analysis
  // ===================================

  getPercentageChange(currentPeriod = "month") {
    const current = this.getTotalExpenses(currentPeriod);

    // Get previous period
    const now = new Date();
    let previousRange;

    if (currentPeriod === "week") {
      previousRange = {
        start: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 14),
        end: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7),
      };
    } else if (currentPeriod === "month") {
      previousRange = {
        start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        end: new Date(now.getFullYear(), now.getMonth(), 0),
      };
    } else {
      previousRange = {
        start: new Date(now.getFullYear() - 1, 0, 1),
        end: new Date(now.getFullYear() - 1, 11, 31),
      };
    }

    const previousExpenses = this.storage.getExpenses({
      startDate: this.formatDate(previousRange.start),
      endDate: this.formatDate(previousRange.end),
    });

    const previous = previousExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );

    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  }

  // ===================================
  // Report Generation
  // ===================================

  generateWeeklyReport() {
    const range = this.getDateRange("week");
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryBreakdown = this.getExpensesByCategory("week");
    const dailyAverage = total / 7;
    const trend = this.getExpenseTrend("week");

    return {
      period: "week",
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
      totalExpenses: total,
      transactionCount: expenses.length,
      dailyAverage,
      categoryBreakdown,
      trend,
      topCategories: this.getTopCategories("week", 3),
    };
  }

  generateMonthlyReport() {
    const range = this.getDateRange("month");
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryBreakdown = this.getExpensesByCategory("month");
    const budgetStatuses = this.getAllBudgetStatuses("month");
    const totalBudget = budgetStatuses.reduce((sum, b) => sum + b.budget, 0);
    const daysInMonth = new Date(
      range.end.getFullYear(),
      range.end.getMonth() + 1,
      0,
    ).getDate();
    const dailyAverage = total / daysInMonth;

    return {
      period: "month",
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
      totalExpenses: total,
      totalBudget,
      budgetRemaining: totalBudget - total,
      budgetUtilization: totalBudget > 0 ? (total / totalBudget) * 100 : 0,
      transactionCount: expenses.length,
      dailyAverage,
      categoryBreakdown,
      budgetStatuses,
      trend: this.getExpenseTrend("month"),
      topCategories: this.getTopCategories("month", 5),
    };
  }

  generateYearlyReport() {
    const range = this.getDateRange("year");
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryBreakdown = this.getExpensesByCategory("year");
    const monthlyAverage = total / 12;

    // Group by month
    const monthlyTotals = {};
    expenses.forEach((expense) => {
      const month = expense.date.substring(0, 7); // YYYY-MM
      if (!monthlyTotals[month]) {
        monthlyTotals[month] = 0;
      }
      monthlyTotals[month] += expense.amount;
    });

    const monthlyTrend = Object.entries(monthlyTotals)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month));

    return {
      period: "year",
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
      totalExpenses: total,
      transactionCount: expenses.length,
      monthlyAverage,
      categoryBreakdown,
      monthlyTrend,
      topCategories: this.getTopCategories("year", 5),
    };
  }

  generateReport(type = "monthly") {
    switch (type) {
      case "weekly":
        return this.generateWeeklyReport();
      case "monthly":
        return this.generateMonthlyReport();
      case "yearly":
        return this.generateYearlyReport();
      default:
        return this.generateMonthlyReport();
    }
  }

  // ===================================
  // Statistics
  // ===================================

  getStatistics(period = "month") {
    const range = this.getDateRange(period);
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    if (expenses.length === 0) {
      return {
        total: 0,
        average: 0,
        median: 0,
        min: 0,
        max: 0,
        count: 0,
      };
    }

    const amounts = expenses.map((e) => e.amount).sort((a, b) => a - b);
    const total = amounts.reduce((sum, amount) => sum + amount, 0);
    const average = total / amounts.length;
    const median =
      amounts.length % 2 === 0
        ? (amounts[amounts.length / 2 - 1] + amounts[amounts.length / 2]) / 2
        : amounts[Math.floor(amounts.length / 2)];

    return {
      total,
      average,
      median,
      min: amounts[0],
      max: amounts[amounts.length - 1],
      count: amounts.length,
    };
  }

  // ===================================
  // Data Export for Reports
  // ===================================

  exportReportAsJSON(type = "monthly") {
    const report = this.generateReport(type);
    const dataStr = JSON.stringify(report, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expense_report_${type}_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  exportReportAsCSV(type = "monthly") {
    const range = this.getDateRange(
      type === "weekly" ? "week" : type === "yearly" ? "year" : "month",
    );
    const expenses = this.storage.getExpenses({
      startDate: this.formatDate(range.start),
      endDate: this.formatDate(range.end),
    });

    // Create CSV content
    const headers = ["Date", "Category", "Amount", "Description"];
    const rows = expenses.map((e) => [
      e.date,
      e.category,
      e.amount.toFixed(2),
      e.description || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expenses_${type}_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

// Create global analytics instance
const analytics = new AnalyticsEngine(storage);
