// ===================================
// Main Application Logic
// ===================================

class ExpenseTrackerApp {
  constructor() {
    this.currentView = "dashboard";
    this.currentPeriod = "month";
    this.currentReportType = "monthly";
    this.init();
  }

  // ===================================
  // Initialization
  // ===================================

  init() {
    this.setupEventListeners();
    this.loadDashboard();
    this.setTodayDate();
  }

  setupEventListeners() {
    // Navigation
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => this.handleNavigation(e));
    });

    // Period selector
    document.querySelectorAll(".period-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => this.handlePeriodChange(e));
    });

    // Expense form
    document
      .getElementById("add-expense-btn")
      ?.addEventListener("click", () => this.showExpenseForm());
    document
      .getElementById("cancel-expense-btn")
      ?.addEventListener("click", () => this.hideExpenseForm());
    document
      .getElementById("expense-form")
      ?.addEventListener("submit", (e) => this.handleExpenseSubmit(e));

    // Budget form
    document
      .getElementById("add-budget-btn")
      ?.addEventListener("click", () => this.showBudgetForm());
    document
      .getElementById("cancel-budget-btn")
      ?.addEventListener("click", () => this.hideBudgetForm());
    document
      .getElementById("budget-form")
      ?.addEventListener("submit", (e) => this.handleBudgetSubmit(e));

    // Report controls
    document
      .getElementById("report-type")
      ?.addEventListener("change", (e) => this.handleReportTypeChange(e));
    document
      .getElementById("export-report-btn")
      ?.addEventListener("click", () => this.handleReportExport());
  }

  setTodayDate() {
    const today = new Date().toISOString().split("T")[0];
    const dateInput = document.getElementById("expense-date");
    if (dateInput) {
      dateInput.value = today;
    }
  }

  // ===================================
  // Navigation
  // ===================================

  handleNavigation(e) {
    const view = e.currentTarget.dataset.view;

    // Update active nav button
    document
      .querySelectorAll(".nav-btn")
      .forEach((btn) => btn.classList.remove("active"));
    e.currentTarget.classList.add("active");

    // Update active view
    document
      .querySelectorAll(".view")
      .forEach((v) => v.classList.remove("active"));
    document.getElementById(`${view}-view`)?.classList.add("active");

    this.currentView = view;

    // Load view content
    switch (view) {
      case "dashboard":
        this.loadDashboard();
        break;
      case "expenses":
        this.loadExpenses();
        break;
      case "budgets":
        this.loadBudgets();
        break;
      case "reports":
        this.loadReports();
        break;
    }
  }

  handlePeriodChange(e) {
    const period = e.currentTarget.dataset.period;

    // Update active period button
    document
      .querySelectorAll(".period-btn")
      .forEach((btn) => btn.classList.remove("active"));
    e.currentTarget.classList.add("active");

    this.currentPeriod = period;
    this.loadDashboard();
  }

  // ===================================
  // Dashboard
  // ===================================

  loadDashboard() {
    this.updateStats();
    this.updateCharts();
    this.updateBudgetAlerts();
  }

  updateStats() {
    const total = analytics.getTotalExpenses(this.currentPeriod);
    const change = analytics.getPercentageChange(this.currentPeriod);
    const budgets = analytics.getAllBudgetStatuses(this.currentPeriod);
    const totalBudget = budgets.reduce((sum, b) => sum + b.budget, 0);
    const categories = analytics.getTopCategories(this.currentPeriod);

    // Update total expenses
    document.getElementById("total-expenses").textContent =
      `$${total.toFixed(2)}`;

    const changeEl = document.getElementById("expenses-change");
    const changeText =
      change >= 0 ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`;
    changeEl.textContent = `${changeText} from last period`;
    changeEl.style.color =
      change >= 0 ? "var(--color-danger)" : "var(--color-success)";

    // Update total budget
    document.getElementById("total-budget").textContent =
      `$${totalBudget.toFixed(2)}`;
    const remaining = totalBudget - total;
    const remainingPercent =
      totalBudget > 0 ? (remaining / totalBudget) * 100 : 100;
    document.getElementById("budget-remaining").textContent =
      `${remainingPercent.toFixed(0)}% remaining`;

    // Update categories
    document.getElementById("active-categories").textContent =
      categories.length;
    const topCategory =
      categories.length > 0
        ? `Top: ${categories[0].category}`
        : "No expenses yet";
    document.getElementById("top-category").textContent = topCategory;
  }

  updateCharts() {
    chartManager.updateAllCharts(this.currentPeriod);
  }

  updateBudgetAlerts() {
    const alerts = analytics.getBudgetAlerts(this.currentPeriod);
    const alertsContainer = document.getElementById("budget-alerts");

    if (!alertsContainer) return;

    if (alerts.length === 0) {
      alertsContainer.innerHTML = "";
      return;
    }

    alertsContainer.innerHTML = alerts
      .map((alert) => {
        const alertClass = alert.isOverBudget
          ? "alert-danger"
          : "alert-warning";
        const icon = alert.isOverBudget
          ? '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
          : '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>';

        const title = alert.isOverBudget
          ? `Budget Exceeded: ${alert.category}`
          : `Budget Alert: ${alert.category}`;

        const message = alert.isOverBudget
          ? `You've spent $${alert.spent.toFixed(2)} of your $${alert.budget.toFixed(2)} budget (${alert.percentage.toFixed(0)}%)`
          : `You've used ${alert.percentage.toFixed(0)}% of your $${alert.budget.toFixed(2)} budget`;

        return `
                <div class="alert ${alertClass}">
                    <svg class="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${icon}
                    </svg>
                    <div class="alert-content">
                        <h4>${title}</h4>
                        <p>${message}</p>
                    </div>
                </div>
            `;
      })
      .join("");
  }

  // ===================================
  // Expenses
  // ===================================

  loadExpenses() {
    const expenses = storage.getExpenses();
    const expenseList = document.getElementById("expense-list");

    if (!expenseList) return;

    if (expenses.length === 0) {
      expenseList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <h3>No Expenses Yet</h3>
                    <p>Start tracking your expenses by adding your first transaction</p>
                </div>
            `;
      return;
    }

    expenseList.innerHTML = expenses
      .map((expense) => {
        const categoryIcon = this.getCategoryIcon(expense.category);
        return `
                <div class="expense-item" data-id="${expense.id}">
                    <div class="expense-info">
                        <div class="expense-category-icon">${categoryIcon}</div>
                        <div class="expense-details">
                            <h4>${expense.category}</h4>
                            <p>${expense.description || "No description"} • ${this.formatDate(expense.date)}</p>
                        </div>
                    </div>
                    <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
                    <div class="expense-actions">
                        <button class="icon-btn delete" onclick="app.deleteExpense('${expense.id}')">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
      })
      .join("");
  }

  showExpenseForm() {
    document.getElementById("expense-form-card").style.display = "block";
    document.getElementById("expense-amount").focus();
  }

  hideExpenseForm() {
    document.getElementById("expense-form-card").style.display = "none";
    document.getElementById("expense-form").reset();
    this.setTodayDate();
  }

  handleExpenseSubmit(e) {
    e.preventDefault();

    const expense = {
      amount: document.getElementById("expense-amount").value,
      category: document.getElementById("expense-category").value,
      date: document.getElementById("expense-date").value,
      description: document.getElementById("expense-description").value,
    };

    storage.addExpense(expense);
    this.hideExpenseForm();
    this.loadExpenses();

    // Update dashboard if currently viewing it
    if (this.currentView === "dashboard") {
      this.loadDashboard();
    }

    this.showNotification("Expense added successfully!", "success");
  }

  deleteExpense(id) {
    if (confirm("Are you sure you want to delete this expense?")) {
      storage.deleteExpense(id);
      this.loadExpenses();

      if (this.currentView === "dashboard") {
        this.loadDashboard();
      }

      this.showNotification("Expense deleted successfully!", "success");
    }
  }

  // ===================================
  // Budgets
  // ===================================

  loadBudgets() {
    const budgets = analytics.getAllBudgetStatuses(this.currentPeriod);
    const budgetList = document.getElementById("budget-list");

    if (!budgetList) return;

    if (budgets.length === 0) {
      budgetList.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 6v6l4 2"/>
                    </svg>
                    <h3>No Budgets Set</h3>
                    <p>Set budgets for your spending categories to track your financial goals</p>
                </div>
            `;
      return;
    }

    budgetList.innerHTML = budgets
      .map((budget) => {
        const progressClass = budget.isOverBudget
          ? "danger"
          : budget.isNearLimit
            ? "warning"
            : "";
        const categoryIcon = this.getCategoryIcon(budget.category);

        return `
                <div class="budget-card">
                    <div class="budget-header">
                        <div class="budget-category">${categoryIcon} ${budget.category}</div>
                        <button class="icon-btn delete" onclick="app.deleteBudget('${budget.category}')">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                            </svg>
                        </button>
                    </div>
                    <div class="budget-progress">
                        <div class="budget-amounts">
                            <span class="budget-spent">$${budget.spent.toFixed(2)}</span>
                            <span class="budget-total">of $${budget.budget.toFixed(2)}</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill ${progressClass}" style="width: ${Math.min(budget.percentage, 100)}%"></div>
                        </div>
                        <p class="budget-percentage">${budget.percentage.toFixed(0)}% used</p>
                    </div>
                </div>
            `;
      })
      .join("");
  }

  showBudgetForm() {
    document.getElementById("budget-form-card").style.display = "block";
    document.getElementById("budget-category").focus();
  }

  hideBudgetForm() {
    document.getElementById("budget-form-card").style.display = "none";
    document.getElementById("budget-form").reset();
  }

  handleBudgetSubmit(e) {
    e.preventDefault();

    const budget = {
      category: document.getElementById("budget-category").value,
      amount: document.getElementById("budget-amount").value,
      alertThreshold: document.getElementById("budget-alert").value,
    };

    storage.addBudget(budget);
    this.hideBudgetForm();
    this.loadBudgets();

    if (this.currentView === "dashboard") {
      this.loadDashboard();
    }

    this.showNotification("Budget set successfully!", "success");
  }

  deleteBudget(category) {
    if (
      confirm(`Are you sure you want to delete the budget for ${category}?`)
    ) {
      const budget = storage.getBudgetByCategory(category);
      if (budget) {
        storage.deleteBudget(budget.id);
        this.loadBudgets();

        if (this.currentView === "dashboard") {
          this.loadDashboard();
        }

        this.showNotification("Budget deleted successfully!", "success");
      }
    }
  }

  // ===================================
  // Reports
  // ===================================

  loadReports() {
    const report = analytics.generateReport(this.currentReportType);
    this.updateReportSummary(report);
    this.updateReportChart(report);
  }

  updateReportSummary(report) {
    const summaryContainer = document.getElementById("report-summary");
    if (!summaryContainer) return;

    let summaryHTML = "";

    if (report.period === "yearly") {
      summaryHTML = `
                <div class="summary-card">
                    <h4>Total Expenses</h4>
                    <p>$${report.totalExpenses.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h4>Monthly Average</h4>
                    <p>$${report.monthlyAverage.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h4>Transactions</h4>
                    <p>${report.transactionCount}</p>
                </div>
                <div class="summary-card">
                    <h4>Top Category</h4>
                    <p>${report.topCategories[0]?.category || "N/A"}</p>
                </div>
            `;
    } else {
      summaryHTML = `
                <div class="summary-card">
                    <h4>Total Expenses</h4>
                    <p>$${report.totalExpenses.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h4>Daily Average</h4>
                    <p>$${report.dailyAverage.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h4>Transactions</h4>
                    <p>${report.transactionCount}</p>
                </div>
                ${
                  report.totalBudget !== undefined
                    ? `
                    <div class="summary-card">
                        <h4>Budget Usage</h4>
                        <p>${report.budgetUtilization.toFixed(0)}%</p>
                    </div>
                `
                    : `
                    <div class="summary-card">
                        <h4>Top Category</h4>
                        <p>${report.topCategories[0]?.category || "N/A"}</p>
                    </div>
                `
                }
            `;
    }

    summaryContainer.innerHTML = summaryHTML;
  }

  updateReportChart(report) {
    chartManager.createReportChart("report-chart", this.currentReportType);
  }

  handleReportTypeChange(e) {
    this.currentReportType = e.target.value;
    this.loadReports();
  }

  handleReportExport() {
    const options = [
      { label: "Export as JSON", value: "json" },
      { label: "Export as CSV", value: "csv" },
    ];

    // Simple export - default to CSV
    analytics.exportReportAsCSV(this.currentReportType);
    this.showNotification("Report exported successfully!", "success");
  }

  // ===================================
  // Utility Methods
  // ===================================

  getCategoryIcon(category) {
    const icons = {
      "Food & Dining": "🍔",
      Transportation: "🚗",
      Shopping: "🛍️",
      Entertainment: "🎬",
      "Bills & Utilities": "💡",
      Healthcare: "🏥",
      Education: "📚",
      Travel: "✈️",
      Other: "📦",
    };
    return icons[category] || "📦";
  }

  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  showNotification(message, type = "success") {
    // Create notification element
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === "success" ? "var(--color-success)" : "var(--color-danger)"};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease-out";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// ===================================
// Initialize Application
// ===================================

let app;

document.addEventListener("DOMContentLoaded", () => {
  app = new ExpenseTrackerApp();
});

// Add notification animations
const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
