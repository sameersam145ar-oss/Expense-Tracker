import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import {
  addExpense as createExpenseAPI,
  getAllExpenses,
  updateExpense as updateExpenseAPI,
  deleteExpense as deleteExpenseAPI
} from "./services/expenseService";

import {
  addIncome as createIncomeAPI,
  getAllIncomes,
  updateIncome as updateIncomeAPI,
  deleteIncome as deleteIncomeAPI
} from "./services/incomeService";

function App() {
  // Dark Mode / Light Mode
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light",
  );

  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.body.classList.toggle("dark-mode", theme === "dark");
  }, [theme]);

  const today = new Date();

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const currentMonth = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}`;

  // Add frequency to date
  const addFrequency = (dateString, frequency) => {
    const date = new Date(`${dateString}T12:00:00`);
    const originalDay = date.getDate();

    if (frequency === "Daily") {
      date.setDate(date.getDate() + 1);
    } else if (frequency === "Weekly") {
      date.setDate(date.getDate() + 7);
    } else if (frequency === "Monthly") {
      date.setDate(1);
      date.setMonth(date.getMonth() + 1);

      const lastDay = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0,
      ).getDate();

      date.setDate(Math.min(originalDay, lastDay));
    } else if (frequency === "Yearly") {
      const month = date.getMonth();
      date.setDate(1);
      date.setFullYear(date.getFullYear() + 1);
      date.setMonth(month);

      const lastDay = new Date(
        date.getFullYear(),
        month + 1,
        0,
      ).getDate();

      date.setDate(Math.min(originalDay, lastDay));
    }

    return formatDate(date);
  };

  // Expense State
  const [expense, setExpense] = useState({
    name: "",
    amount: "",
    category: "",
    date: "",
  });

  const [expenses, setExpenses] = useState(
    () => JSON.parse(localStorage.getItem("expenses")) || [],
  );

  const [editIndex, setEditIndex] = useState(null);

  // Income State
  const [income, setIncome] = useState({
    name: "",
    amount: "",
    date: "",
  });

  const [incomes, setIncomes] = useState(
    () => JSON.parse(localStorage.getItem("incomes")) || [],
  );

  const [editIncomeIndex, setEditIncomeIndex] = useState(null);

  // Search and Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  // Budget
  const [budgets, setBudgets] = useState(
    () => JSON.parse(localStorage.getItem("budgets")) || {},
  );

  const [budgetInput, setBudgetInput] = useState(
    () => budgets[currentMonth] || "",
  );

  // Savings Goals
  const [goal, setGoal] = useState({
    name: "",
    target: "",
    saved: "",
  });

  const [goals, setGoals] = useState(
    () => JSON.parse(localStorage.getItem("goals")) || [],
  );

  const [editGoalIndex, setEditGoalIndex] = useState(null);

  // Form Errors
  const [formErrors, setFormErrors] = useState({
    budget: "",
    goal: "",
    income: "",
    expense: "",
    recurring: "",
  });

  // Pagination
  const [incomePage, setIncomePage] = useState(1);
  const [expensePage, setExpensePage] = useState(1);

  const recordsPerPage = 5;

  // Recurring Expense State
  const [recurringExpense, setRecurringExpense] = useState({
    name: "",
    amount: "",
    category: "",
    frequency: "Monthly",
    startDate: formatDate(today),
  });

  const [recurringExpenses, setRecurringExpenses] = useState(
    () => JSON.parse(localStorage.getItem("recurringExpenses")) || [],
  );

  // Notifications State
  const [notifications, setNotifications] = useState(
    () => JSON.parse(localStorage.getItem("notifications")) || [],
  );

  // Browser Notification Permission
  const [browserPermission, setBrowserPermission] = useState(() => {
    if ("Notification" in window) {
      return Notification.permission;
    }

    return "unsupported";
  });

  // Store existing notification IDs
  const previousNotificationIds = useRef(
    new Set(
      (JSON.parse(localStorage.getItem("notifications")) || []).map(
        (item) => item.id,
      ),
    ),
  );

  // Add Notification
  const addNotification = (id, message, type) => {
    setNotifications((current) => {
      const alreadyExists = current.some(
        (item) => item.id === id,
      );

      if (alreadyExists) {
        return current;
      }

      return [
        {
          id,
          message,
          type,
          date: new Date().toLocaleString(),
          read: false,
        },
        ...current,
      ];
    });
  };

  // Enable Browser Notifications
  const enableBrowserNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      setBrowserPermission("unsupported");
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      setBrowserPermission(permission);

      if (permission === "granted") {
        new Notification("Expense Tracker", {
          body: "Browser notifications enabled successfully!",
        });
      } else if (permission === "denied") {
        alert(
          "Notification permission denied. Please enable it in browser settings.",
        );
      }
    } catch (error) {
      console.error("Notification permission error:", error);
    }
  };

  // Show Browser Popup for New Notifications
  useEffect(() => {
    const newNotifications = notifications.filter(
      (item) => !previousNotificationIds.current.has(item.id),
    );

    if (browserPermission === "granted") {
      newNotifications.forEach((item) => {
        new Notification("Expense Tracker", {
          body: item.message,
        });
      });
    }

    // Update previously seen notification IDs
    notifications.forEach((item) => {
      previousNotificationIds.current.add(item.id);
    });
  }, [notifications, browserPermission]);

  const setFormError = (form, message) => {
    setFormErrors((current) => ({
      ...current,
      [form]: message,
    }));
  };

  // Save all data in localStorage
  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
    localStorage.setItem("incomes", JSON.stringify(incomes));
    localStorage.setItem("budgets", JSON.stringify(budgets));
    localStorage.setItem("goals", JSON.stringify(goals));

    localStorage.setItem(
      "recurringExpenses",
      JSON.stringify(recurringExpenses),
    );

    localStorage.setItem(
      "notifications",
      JSON.stringify(notifications),
    );
  }, [
    expenses,
    incomes,
    budgets,
    goals,
    recurringExpenses,
    notifications,
  ]);


  // Prevent duplicate loading/migration during React development StrictMode.
  const backendLoadStarted = useRef(false);

  // Load expenses and incomes from the Spring Boot backend.
  // If the database is empty, copy existing browser data to the backend once.
  useEffect(() => {
    if (backendLoadStarted.current) return;
    backendLoadStarted.current = true;

    const loadBackendData = async () => {
      try {
        let [serverExpenses, serverIncomes] = await Promise.all([
          getAllExpenses(),
          getAllIncomes(),
        ]);

        serverExpenses = Array.isArray(serverExpenses) ? serverExpenses : [];
        serverIncomes = Array.isArray(serverIncomes) ? serverIncomes : [];

        if (serverExpenses.length === 0 &&
            localStorage.getItem("expenseApiMigrationDone") !== "true") {
          const oldExpenses = JSON.parse(localStorage.getItem("expenses") || "[]");
          const migratedExpenses = [];

          for (const item of oldExpenses) {
            const payload = {
              name: String(item.name || "").trim(),
              amount: Number(item.amount),
              category: item.category || "",
              date: item.date || "",
            };

            if (payload.name && payload.category && payload.date &&
                Number.isFinite(payload.amount) && payload.amount > 0) {
              migratedExpenses.push(await createExpenseAPI(payload));
            }
          }

          serverExpenses = migratedExpenses;
          localStorage.setItem("expenseApiMigrationDone", "true");
        } else if (serverExpenses.length > 0) {
          localStorage.setItem("expenseApiMigrationDone", "true");
        }

        if (serverIncomes.length === 0 &&
            localStorage.getItem("incomeApiMigrationDone") !== "true") {
          const oldIncomes = JSON.parse(localStorage.getItem("incomes") || "[]");
          const migratedIncomes = [];

          for (const item of oldIncomes) {
            const payload = {
              name: String(item.name || "").trim(),
              amount: Number(item.amount),
              date: item.date || "",
            };

            if (payload.name && payload.date &&
                Number.isFinite(payload.amount) && payload.amount > 0) {
              migratedIncomes.push(await createIncomeAPI(payload));
            }
          }

          serverIncomes = migratedIncomes;
          localStorage.setItem("incomeApiMigrationDone", "true");
        } else if (serverIncomes.length > 0) {
          localStorage.setItem("incomeApiMigrationDone", "true");
        }

        setExpenses(serverExpenses);
        setIncomes(serverIncomes);
      } catch (error) {
        console.error("Could not load data from backend:", error);
        setFormError("expense", "Could not connect to the backend. Make sure Spring Boot is running on port 8080.");
        setFormError("income", "Could not connect to the backend. Make sure Spring Boot is running on port 8080.");
      }
    };

    loadBackendData();
  }, []);

  // Automatically add due recurring expenses
  useEffect(() => {
    const todayDate = formatDate(new Date());

    const dueExpenses = [];
    let updated = false;

    const updatedRecurringExpenses = recurringExpenses.map((item) => {
      let nextDate = item.nextDate;
      let safetyCount = 0;

      while (nextDate && nextDate <= todayDate && safetyCount < 1000) {
        dueExpenses.push({
          recurringId: item.id,
          name: item.name,
          amount: item.amount,
          category: item.category,
          date: nextDate,
        });

        nextDate = addFrequency(nextDate, item.frequency);
        updated = true;
        safetyCount++;
      }

      return {
        ...item,
        nextDate,
      };
    });

    if (dueExpenses.length > 0) {
      setExpenses((current) => {
        const newExpenses = [...current];

        dueExpenses.forEach((dueItem) => {
          const alreadyExists = newExpenses.some(
            (item) =>
              item.recurringId === dueItem.recurringId &&
              item.date === dueItem.date,
          );

          if (!alreadyExists) {
            newExpenses.push({
              name: dueItem.name,
              amount: dueItem.amount,
              category: dueItem.category,
              date: dueItem.date,
              recurringId: dueItem.recurringId,
            });
          }
        });

        return newExpenses;
      });
    }

    if (updated) {
      setRecurringExpenses(updatedRecurringExpenses);
    }
  }, [recurringExpenses]);

  // Dashboard Calculations
  const totalIncome = incomes.reduce(
    (total, item) => total + Number(item.amount),
    0,
  );

  const totalExpense = expenses.reduce(
    (total, item) => total + Number(item.amount),
    0,
  );

  const balance = totalIncome - totalExpense;

  // Monthly Calculations
  const monthlyIncome = incomes
    .filter((item) => item.date?.startsWith(selectedMonth))
    .reduce((total, item) => total + Number(item.amount), 0);

  const monthlyExpense = expenses
    .filter((item) => item.date?.startsWith(selectedMonth))
    .reduce((total, item) => total + Number(item.amount), 0);

  const monthlyBalance = monthlyIncome - monthlyExpense;

  // Budget Calculations
  const monthlyBudget = Number(budgets[selectedMonth] || 0);
  const remainingBudget = monthlyBudget - monthlyExpense;

  const budgetPercentage =
    monthlyBudget > 0
      ? Math.min((monthlyExpense / monthlyBudget) * 100, 100)
      : 0;

  // Budget Notifications
  useEffect(() => {
    if (monthlyBudget <= 0) return;

    const alertKey = `budget80-${selectedMonth}`;
    const exceededKey = `budgetExceeded-${selectedMonth}`;

    if (
      monthlyExpense >= monthlyBudget * 0.8 &&
      monthlyExpense <= monthlyBudget
    ) {
      addNotification(
        alertKey,
        `Warning! You have used 80% of your ${selectedMonth} budget.`,
        "warning",
      );
    }

    if (monthlyExpense > monthlyBudget) {
      addNotification(
        exceededKey,
        `Budget exceeded! You spent ₹${monthlyExpense - monthlyBudget} more than your budget.`,
        "danger",
      );
    }
  }, [monthlyExpense, monthlyBudget, selectedMonth]);

  const handleMonthChange = (e) => {
    const month = e.target.value;
    setSelectedMonth(month);
    setBudgetInput(budgets[month] || "");
  };

  // Save Budget
  const saveBudget = (e) => {
    e.preventDefault();

    if (!Number.isFinite(Number(budgetInput)) || Number(budgetInput) <= 0) {
      setFormError("budget", "Please enter a budget amount greater than 0.");
      return;
    }

    setFormError("budget", "");

    setBudgets({
      ...budgets,
      [selectedMonth]: Number(budgetInput),
    });

    alert("Monthly budget saved successfully!");
  };

  // Expense Functions
  const handleExpenseChange = (e) => {
    setExpense({
      ...expense,
      [e.target.name]: e.target.value,
    });

    setFormError("expense", "");
  };

  const addExpense = async (e) => {
    e.preventDefault();

    if (!expense.name.trim() || !expense.category || !expense.date) {
      setFormError("expense", "Please complete all expense fields.");
      return;
    }

    if (
      !Number.isFinite(Number(expense.amount)) ||
      Number(expense.amount) <= 0
    ) {
      setFormError("expense", "Please enter an expense amount greater than 0.");
      return;
    }

    setFormError("expense", "");

    const payload = {
      name: expense.name.trim(),
      amount: Number(expense.amount),
      category: expense.category,
      date: expense.date,
    };

    try {
      if (editIndex === null) {
        const savedExpense = await createExpenseAPI(payload);
        setExpenses((current) => [...current, savedExpense || payload]);
      } else {
        const existingExpense = expenses[editIndex];

        if (!existingExpense || existingExpense.id == null) {
          throw new Error("Expense ID is missing. Please refresh the page and try again.");
        }

        const updatedExpense = await updateExpenseAPI(existingExpense.id, payload);
        setExpenses((current) =>
          current.map((item, index) =>
            index === editIndex ? (updatedExpense || { ...existingExpense, ...payload }) : item
          )
        );
        setEditIndex(null);
      }

      setExpense({
        name: "",
        amount: "",
        category: "",
        date: "",
      });
    } catch (error) {
      console.error("Expense save failed:", error);
      setFormError("expense", "Could not save expense to the server. Please check that the backend is running.");
    }
  };

  const deleteExpense = async (index) => {
    const selectedExpense = expenses[index];

    if (!selectedExpense || selectedExpense.id == null) {
      setFormError("expense", "Expense ID is missing. Please refresh the page and try again.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    try {
      await deleteExpenseAPI(selectedExpense.id);
      setExpenses((current) =>
        current.filter((item) => item.id !== selectedExpense.id)
      );
    } catch (error) {
      console.error("Expense delete failed:", error);
      setFormError("expense", "Could not delete expense from the server.");
    }
  };

  const editExpense = (index) => {
    setExpense({
      name: expenses[index].name,
      amount: expenses[index].amount,
      category: expenses[index].category,
      date: expenses[index].date,
    });

    setEditIndex(index);
  };

  // Income Functions
  const handleIncomeChange = (e) => {
    setIncome({
      ...income,
      [e.target.name]: e.target.value,
    });

    setFormError("income", "");
  };

  const addIncome = async (e) => {
    e.preventDefault();

    if (!income.name.trim() || !income.date) {
      setFormError("income", "Please complete all income fields.");
      return;
    }

    if (
      !Number.isFinite(Number(income.amount)) ||
      Number(income.amount) <= 0
    ) {
      setFormError("income", "Please enter an income amount greater than 0.");
      return;
    }

    setFormError("income", "");

    const payload = {
      name: income.name.trim(),
      amount: Number(income.amount),
      date: income.date,
    };

    try {
      if (editIncomeIndex === null) {
        const savedIncome = await createIncomeAPI(payload);
        setIncomes((current) => [...current, savedIncome || payload]);
      } else {
        const existingIncome = incomes[editIncomeIndex];

        if (!existingIncome || existingIncome.id == null) {
          throw new Error("Income ID is missing. Please refresh the page and try again.");
        }

        const updatedIncome = await updateIncomeAPI(existingIncome.id, payload);
        setIncomes((current) =>
          current.map((item, index) =>
            index === editIncomeIndex ? (updatedIncome || { ...existingIncome, ...payload }) : item
          )
        );
        setEditIncomeIndex(null);
      }

      setIncome({
        name: "",
        amount: "",
        date: "",
      });
    } catch (error) {
      console.error("Income save failed:", error);
      setFormError("income", "Could not save income to the server. Please check that the backend is running.");
    }
  };

  const deleteIncome = async (index) => {
    const selectedIncome = incomes[index];

    if (!selectedIncome || selectedIncome.id == null) {
      setFormError("income", "Income ID is missing. Please refresh the page and try again.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this income?")) {
      return;
    }

    try {
      await deleteIncomeAPI(selectedIncome.id);
      setIncomes((current) =>
        current.filter((item) => item.id !== selectedIncome.id)
      );
    } catch (error) {
      console.error("Income delete failed:", error);
      setFormError("income", "Could not delete income from the server.");
    }
  };

  const editIncome = (index) => {
    setIncome(incomes[index]);
    setEditIncomeIndex(index);
  };

  // Savings Goal Functions
  const handleGoalChange = (e) => {
    setGoal({
      ...goal,
      [e.target.name]: e.target.value,
    });

    setFormError("goal", "");
  };

  const saveGoal = (e) => {
    e.preventDefault();

    if (!goal.name.trim()) {
      setFormError("goal", "Please enter a name for your savings goal.");
      return;
    }

    if (
      !Number.isFinite(Number(goal.target)) ||
      Number(goal.target) <= 0 ||
      !Number.isFinite(Number(goal.saved)) ||
      Number(goal.saved) < 0
    ) {
      setFormError(
        "goal",
        "Enter a target greater than 0 and saved amount of 0 or more.",
      );
      return;
    }

    if (Number(goal.saved) > Number(goal.target)) {
      setFormError(
        "goal",
        "Saved amount cannot be greater than the target amount.",
      );
      return;
    }

    setFormError("goal", "");

    if (editGoalIndex === null) {
      setGoals([...goals, goal]);
    } else {
      const updatedGoals = [...goals];
      updatedGoals[editGoalIndex] = goal;
      setGoals(updatedGoals);
      setEditGoalIndex(null);
    }

    setGoal({
      name: "",
      target: "",
      saved: "",
    });
  };

  // Savings Goal Notifications
  useEffect(() => {
    goals.forEach((item, index) => {
      if (
        Number(item.saved) >= Number(item.target) &&
        Number(item.target) > 0
      ) {
        const notificationId =
          `goal-${index}-${item.name}-${item.target}`;

        addNotification(
          notificationId,
          `Congratulations! Your savings goal "${item.name}" has been completed!`,
          "success",
        );
      }
    });
  }, [goals]);

  const editGoal = (index) => {
    setGoal(goals[index]);
    setEditGoalIndex(index);
  };

  const deleteGoal = (index) => {
    setGoals(goals.filter((_, i) => i !== index));
  };

  // Recurring Expense Functions
  const handleRecurringChange = (e) => {
    setRecurringExpense({
      ...recurringExpense,
      [e.target.name]: e.target.value,
    });

    setFormError("recurring", "");
  };

  const addRecurringExpense = (e) => {
    e.preventDefault();

    if (
      !recurringExpense.name.trim() ||
      !recurringExpense.category ||
      !recurringExpense.startDate
    ) {
      setFormError("recurring", "Please complete all recurring expense fields.");
      return;
    }

    if (
      !Number.isFinite(Number(recurringExpense.amount)) ||
      Number(recurringExpense.amount) <= 0
    ) {
      setFormError("recurring", "Please enter an amount greater than 0.");
      return;
    }

    const newRecurringExpense = {
      ...recurringExpense,
      amount: Number(recurringExpense.amount),
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      nextDate: recurringExpense.startDate,
    };

    setRecurringExpenses([
      ...recurringExpenses,
      newRecurringExpense,
    ]);

    // Recurring Expense Notification
    addNotification(
      `recurring-${newRecurringExpense.id}`,
      `Recurring expense "${newRecurringExpense.name}" added successfully.`,
      "info",
    );

    setRecurringExpense({
      name: "",
      amount: "",
      category: "",
      frequency: "Monthly",
      startDate: formatDate(new Date()),
    });

    setFormError("recurring", "");
    alert("Recurring expense added successfully!");
  };

  const deleteRecurringExpense = (id) => {
    setRecurringExpenses(
      recurringExpenses.filter((item) => item.id !== id),
    );
  };

  // Notification Functions
  const markNotificationAsRead = (id) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, read: true }
          : item,
      ),
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        read: true,
      })),
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(
    (item) => !item.read,
  ).length;

  // =====================================
  // DATA BACKUP & RESTORE
  // =====================================

  // Download Data Backup
  const downloadBackup = () => {
    const backupData = {
      appName: "Expense Tracker",
      backupDate: new Date().toISOString(),
      theme,
      expenses,
      incomes,
      budgets,
      goals,
      recurringExpenses,
      notifications,
    };

    const jsonData = JSON.stringify(backupData, null, 2);

    const blob = new Blob([jsonData], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `ExpenseTracker_Backup_${formatDate(new Date())}.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Backup downloaded successfully!");
  };

  // Restore Data Backup
  const restoreBackup = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    try {
      const fileContent = await file.text();
      const backupData = JSON.parse(fileContent);

      // Validate backup data
      if (
        !Array.isArray(backupData.expenses) ||
        !Array.isArray(backupData.incomes) ||
        typeof backupData.budgets !== "object" ||
        backupData.budgets === null ||
        Array.isArray(backupData.budgets) ||
        !Array.isArray(backupData.goals) ||
        !Array.isArray(backupData.recurringExpenses) ||
        !Array.isArray(backupData.notifications)
      ) {
        throw new Error("Invalid backup file");
      }

      const confirmRestore = window.confirm(
        "Restoring backup will replace your current data. Continue?",
      );

      if (!confirmRestore) {
        e.target.value = "";
        return;
      }

      // Restore all data
      setExpenses(backupData.expenses);
      setIncomes(backupData.incomes);
      setBudgets(backupData.budgets);
      setGoals(backupData.goals);
      setRecurringExpenses(backupData.recurringExpenses);
      setNotifications(backupData.notifications);

      // Restore theme
      if (
        backupData.theme === "light" ||
        backupData.theme === "dark"
      ) {
        setTheme(backupData.theme);
      }

      // Update notification IDs
      previousNotificationIds.current = new Set(
        backupData.notifications.map((item) => item.id),
      );

      // Reset forms and pagination
      setEditIndex(null);
      setEditIncomeIndex(null);
      setEditGoalIndex(null);

      setIncomePage(1);
      setExpensePage(1);

      setBudgetInput(
        backupData.budgets[selectedMonth] || "",
      );

      alert("Backup restored successfully!");

    } catch (error) {
      alert(
        "Invalid backup file! Please select a valid Expense Tracker backup.",
      );

      console.error("Restore error:", error);
    }

    e.target.value = "";
  };

  // Export Expenses to CSV
  const exportExpenses = () => {
    if (expenses.length === 0) {
      alert("No expenses available to export!");
      return;
    }

    const headers = ["Expense Name", "Amount", "Category", "Date"];

    const rows = expenses.map((item) => [
      item.name,
      item.amount,
      item.category,
      item.date,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Expense_Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Export Monthly Report
  const exportMonthlyReport = () => {
    const monthlyExpensesList = expenses.filter((item) =>
      item.date?.startsWith(selectedMonth),
    );

    const monthlyIncomesList = incomes.filter((item) =>
      item.date?.startsWith(selectedMonth),
    );

    if (
      monthlyExpensesList.length === 0 &&
      monthlyIncomesList.length === 0
    ) {
      alert("No income or expenses available for the selected month!");
      return;
    }

    const categorySummary = Object.values(
      monthlyExpensesList.reduce((result, item) => {
        const category = item.category || "Others";

        if (!result[category]) {
          result[category] = {
            name: category,
            amount: 0,
          };
        }

        result[category].amount += Number(item.amount);
        return result;
      }, {}),
    );

    const reportRows = [
      ["MONTHLY REPORT", selectedMonth],
      [],
      ["Monthly Income", monthlyIncome],
      ["Monthly Expense", monthlyExpense],
      ["Monthly Balance", monthlyBalance],
      [],
      ["INCOME DETAILS"],
      ["Name", "Amount", "Date"],
      ...monthlyIncomesList.map((item) => [
        item.name,
        item.amount,
        item.date,
      ]),
      [],
      ["EXPENSE DETAILS"],
      ["Name", "Amount", "Category", "Date"],
      ...monthlyExpensesList.map((item) => [
        item.name,
        item.amount,
        item.category,
        item.date,
      ]),
      [],
      ["CATEGORY-WISE EXPENSE"],
      ["Category", "Amount"],
      ...categorySummary.map((item) => [
        item.name,
        item.amount,
      ]),
    ];

    const csvContent = reportRows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Monthly_Report_${selectedMonth}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Search and Filters
  const filteredExpenses = expenses
    .map((item, index) => ({
      ...item,
      originalIndex: index,
    }))
    .filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        item.category === selectedCategory;

      const matchesDate =
        selectedDate === "" || item.date === selectedDate;

      return matchesSearch && matchesCategory && matchesDate;
    });

  // Income Pagination
  const totalIncomePages = Math.ceil(
    incomes.length / recordsPerPage,
  );

  const incomeStartIndex = (incomePage - 1) * recordsPerPage;

  const currentIncomes = incomes
    .map((item, index) => ({
      ...item,
      originalIndex: index,
    }))
    .slice(
      incomeStartIndex,
      incomeStartIndex + recordsPerPage,
    );

  // Expense Pagination
  const totalExpensePages = Math.ceil(
    filteredExpenses.length / recordsPerPage,
  );

  const expenseStartIndex = (expensePage - 1) * recordsPerPage;

  const currentExpenses = filteredExpenses.slice(
    expenseStartIndex,
    expenseStartIndex + recordsPerPage,
  );

  // Monthly Category Chart Data
  const categoryData = Object.values(
    expenses
      .filter((item) => item.date?.startsWith(selectedMonth))
      .reduce((result, item) => {
        const category = item.category || "Others";

        if (!result[category]) {
          result[category] = {
            name: category,
            amount: 0,
          };
        }

        result[category].amount += Number(item.amount);
        return result;
      }, {}),
  );

  const chartColors = [
    "#1d5738",
    "#d6a84b",
    "#668f78",
    "#b94b43",
    "#8c7652",
    "#6d8293",
    "#a5a58d",
  ];

  const totalCategoryExpense = categoryData.reduce(
    (total, item) => total + item.amount,
    0,
  );

  let runningPercentage = 0;

  const pieGradient = `conic-gradient(${categoryData
    .map((item, index) => {
      const start = runningPercentage;

      const percentage =
        totalCategoryExpense > 0
          ? (item.amount / totalCategoryExpense) * 100
          : 0;

      runningPercentage += percentage;

      return `${chartColors[index % chartColors.length]} ${start}% ${runningPercentage}%`;
    })
    .join(", ")})`;

  const maxCategoryExpense = Math.max(
    ...categoryData.map((item) => item.amount),
    0,
  );

  return (
    <div>
      {/* Theme Toggle */}
      <button
        type="button"
        className="theme-toggle"
        onClick={() =>
          setTheme(theme === "light" ? "dark" : "light")
        }
      >
        {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
      </button>

      <h1>Expense Tracker</h1>

      {/* Data Backup and Restore */}
      <div className="expense-list">
        <h2>💾 Data Backup & Restore</h2>

        <p>
          Download your complete Expense Tracker data or
          restore your previous backup.
        </p>

        <div style={{ marginTop: "20px" }}>
          <button
            type="button"
            onClick={downloadBackup}
          >
            ⬇️ Download Backup
          </button>
        </div>

        <div style={{ marginTop: "20px" }}>
          <h3>Restore Previous Backup</h3>

          <input
            type="file"
            accept=".json,application/json"
            onChange={restoreBackup}
          />
        </div>
      </div>

      {/* Notifications */}
      <div className="expense-list">
        <h2>
          🔔 Notifications ({unreadCount} Unread)
        </h2>

        {/* Browser Notification Settings */}
        <div style={{ marginBottom: "20px" }}>
          <button
            type="button"
            onClick={enableBrowserNotifications}
            disabled={browserPermission === "granted"}
          >
            {browserPermission === "granted"
              ? "✓ Browser Notifications Enabled"
              : "Enable Browser Notifications"}
          </button>

          <p style={{ marginTop: "10px" }}>
            Browser Notification Status:{" "}
            <strong>
              {browserPermission === "granted"
                ? "Enabled"
                : browserPermission === "denied"
                  ? "Blocked"
                  : browserPermission === "unsupported"
                    ? "Not Supported"
                    : "Not Enabled"}
            </strong>
          </p>

          {browserPermission === "denied" && (
            <p>
              Notifications are blocked. Please enable them from your
              browser site settings.
            </p>
          )}
        </div>

        <div style={{ marginBottom: "15px" }}>
          <button
            type="button"
            onClick={markAllNotificationsAsRead}
            disabled={unreadCount === 0}
          >
            Mark All as Read
          </button>

          <button
            type="button"
            onClick={clearNotifications}
            disabled={notifications.length === 0}
          >
            Clear All
          </button>
        </div>

        {notifications.length === 0 ? (
          <p>No notifications yet.</p>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{
                marginTop: "15px",
                borderLeft: `5px solid ${
                  item.type === "danger"
                    ? "#b94b43"
                    : item.type === "warning"
                      ? "#d6a84b"
                      : item.type === "success"
                        ? "#28764b"
                        : "#668f78"
                }`,
                opacity: item.read ? 0.65 : 1,
              }}
            >
              <p>
                {item.type === "danger"
                  ? "🚨"
                  : item.type === "warning"
                    ? "⚠️"
                    : item.type === "success"
                      ? "🎉"
                      : "🔔"}{" "}
                {item.message}
              </p>

              <small>{item.date}</small>

              <p>
                {item.read ? "✓ Read" : "● Unread"}
              </p>

              {!item.read && (
                <button
                  type="button"
                  onClick={() =>
                    markNotificationAsRead(item.id)
                  }
                >
                  Mark as Read
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Dashboard */}
      <div className="container">
        <div className="card">
          <h3>Total Income</h3>
          <h2>₹{totalIncome}</h2>
        </div>

        <div className="card">
          <h3>Total Expense</h3>
          <h2>₹{totalExpense}</h2>
        </div>

        <div className="card">
          <h3>Balance</h3>
          <h2>₹{balance}</h2>
        </div>
      </div>

      {/* Monthly Report */}
      <div className="expense-list">
        <h2>Monthly Report</h2>

        <input
          type="month"
          value={selectedMonth}
          onChange={handleMonthChange}
        />

        <button type="button" onClick={exportMonthlyReport}>
          Export Monthly Report
        </button>

        <div className="container">
          <div className="card">
            <h3>Monthly Income</h3>
            <h2>₹{monthlyIncome}</h2>
          </div>

          <div className="card">
            <h3>Monthly Expense</h3>
            <h2>₹{monthlyExpense}</h2>
          </div>

          <div className="card">
            <h3>Monthly Balance</h3>
            <h2>₹{monthlyBalance}</h2>
          </div>
        </div>
      </div>

      {/* Monthly Budget */}
      <div className="expense-list">
        <h2>Monthly Budget</h2>

        <form onSubmit={saveBudget} noValidate>
          {formErrors.budget && (
            <p className="form-error" role="alert">
              {formErrors.budget}
            </p>
          )}

          <input
            type="number"
            placeholder="Enter Monthly Budget"
            value={budgetInput}
            onChange={(e) => {
              setBudgetInput(e.target.value);
              setFormError("budget", "");
            }}
            min="1"
            required
          />

          <button type="submit">Save Budget</button>
        </form>

        <div className="container">
          <div className="card">
            <h3>Budget Amount</h3>
            <h2>₹{monthlyBudget}</h2>
          </div>

          <div className="card">
            <h3>Amount Spent</h3>
            <h2>₹{monthlyExpense}</h2>
          </div>

          <div className="card">
            <h3>Remaining Budget</h3>
            <h2>₹{remainingBudget}</h2>
          </div>
        </div>

        {monthlyBudget > 0 && (
          <>
            <h3>Budget Usage: {budgetPercentage.toFixed(1)}%</h3>

            <div
              style={{
                width: "100%",
                height: "14px",
                background: "#e5e5e5",
                borderRadius: "20px",
                overflow: "hidden",
                marginTop: "12px",
              }}
            >
              <div
                style={{
                  width: `${budgetPercentage}%`,
                  height: "100%",
                  background:
                    monthlyExpense > monthlyBudget
                      ? "#b94b43"
                      : "#28764b",
                  transition: "0.3s",
                }}
              ></div>
            </div>

            {remainingBudget < 0 ? (
              <p style={{ color: "#b94b43", marginTop: "15px" }}>
                Warning! Budget exceeded by ₹
                {Math.abs(remainingBudget)}.
              </p>
            ) : (
              <p style={{ color: "#28764b", marginTop: "15px" }}>
                You have ₹{remainingBudget} budget remaining.
              </p>
            )}
          </>
        )}
      </div>

      {/* Savings Goals */}
      <div className="expense-list">
        <h2>Savings Goals</h2>

        <form onSubmit={saveGoal} noValidate>
          {formErrors.goal && (
            <p className="form-error" role="alert">
              {formErrors.goal}
            </p>
          )}

          <input
            type="text"
            name="name"
            placeholder="Goal Name (Example: Laptop)"
            value={goal.name}
            onChange={handleGoalChange}
            required
          />

          <input
            type="number"
            name="target"
            placeholder="Target Amount"
            value={goal.target}
            onChange={handleGoalChange}
            min="1"
            required
          />

          <input
            type="number"
            name="saved"
            placeholder="Already Saved Amount"
            value={goal.saved}
            onChange={handleGoalChange}
            min="0"
            required
          />

          <button type="submit">
            {editGoalIndex === null ? "Add Savings Goal" : "Update Goal"}
          </button>
        </form>

        {goals.length === 0 ? (
          <p style={{ marginTop: "20px" }}>
            No savings goals added yet.
          </p>
        ) : (
          goals.map((item, index) => {
            const target = Number(item.target);
            const saved = Number(item.saved);
            const remaining = target - saved;
            const percentage = Math.min((saved / target) * 100, 100);

            return (
              <div
                className="card"
                key={index}
                style={{ marginTop: "20px" }}
              >
                <h3>{item.name}</h3>
                <p>Target Amount: ₹{target}</p>
                <p>Saved Amount: ₹{saved}</p>
                <p>Remaining Amount: ₹{remaining}</p>

                <h3 style={{ marginTop: "15px" }}>
                  Progress: {percentage.toFixed(1)}%
                </h3>

                <div
                  style={{
                    width: "100%",
                    height: "14px",
                    background: "#e5e5e5",
                    borderRadius: "20px",
                    overflow: "hidden",
                    margin: "12px 0",
                  }}
                >
                  <div
                    style={{
                      width: `${percentage}%`,
                      height: "100%",
                      background: "#28764b",
                      transition: "0.3s",
                    }}
                  ></div>
                </div>

                {saved >= target && (
                  <p style={{ color: "#28764b" }}>
                    Congratulations! Goal completed!
                  </p>
                )}

                <button onClick={() => editGoal(index)}>Edit</button>
                <button onClick={() => deleteGoal(index)}>Delete</button>
              </div>
            );
          })
        )}
      </div>

      {/* Recurring Expenses */}
      <div className="expense-list">
        <h2>Recurring Expenses 🔁</h2>

        <p>
          Add expenses that repeat daily, weekly, monthly or yearly.
        </p>

        <form onSubmit={addRecurringExpense} noValidate>
          {formErrors.recurring && (
            <p className="form-error" role="alert">
              {formErrors.recurring}
            </p>
          )}

          <input
            type="text"
            name="name"
            placeholder="Expense Name (Example: Room Rent)"
            value={recurringExpense.name}
            onChange={handleRecurringChange}
            required
          />

          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={recurringExpense.amount}
            onChange={handleRecurringChange}
            min="1"
            required
          />

          <select
            name="category"
            value={recurringExpense.category}
            onChange={handleRecurringChange}
            required
          >
            <option value="">Select Category</option>
            <option value="Food">Food</option>
            <option value="Travel">Travel</option>
            <option value="Shopping">Shopping</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Bills">Bills</option>
            <option value="Health">Health</option>
            <option value="Others">Others</option>
          </select>

          <select
            name="frequency"
            value={recurringExpense.frequency}
            onChange={handleRecurringChange}
          >
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>

          <label>First Expense Date</label>

          <input
            type="date"
            name="startDate"
            value={recurringExpense.startDate}
            onChange={handleRecurringChange}
            required
          />

          <button type="submit">
            Add Recurring Expense
          </button>
        </form>

        <h3 style={{ marginTop: "25px" }}>
          Your Recurring Expenses
        </h3>

        {recurringExpenses.length === 0 ? (
          <p style={{ marginTop: "15px" }}>
            No recurring expenses added yet.
          </p>
        ) : (
          recurringExpenses.map((item) => (
            <div
              className="card"
              key={item.id}
              style={{ marginTop: "20px" }}
            >
              <h3>{item.name}</h3>

              <p>Amount: ₹{item.amount}</p>
              <p>Category: {item.category}</p>
              <p>Frequency: {item.frequency}</p>
              <p>Next Date: {item.nextDate}</p>

              <button
                type="button"
                onClick={() => deleteRecurringExpense(item.id)}
              >
                Delete Recurring Expense
              </button>
            </div>
          ))
        )}
      </div>

      {/* Monthly Expense Category Charts */}
      <div className="expense-list">
        <h2>Expense Category Analysis</h2>
        <h3>Selected Month: {selectedMonth}</h3>

        {categoryData.length === 0 ? (
          <p>
            No expenses found for this month. Add some expenses to view your
            charts.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "25px",
              marginTop: "25px",
            }}
          >
            {/* Pie Chart */}
            <div className="card" style={{ minWidth: 0 }}>
              <h3>Category-wise Expenses</h3>

              <div
                style={{
                  width: "220px",
                  height: "220px",
                  maxWidth: "100%",
                  borderRadius: "50%",
                  margin: "25px auto",
                  background: pieGradient,
                }}
              ></div>

              <div style={{ marginTop: "20px" }}>
                {categoryData.map((item, index) => {
                  const percentage =
                    totalCategoryExpense > 0
                      ? (item.amount / totalCategoryExpense) * 100
                      : 0;

                  return (
                    <div
                      key={item.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "10px",
                        marginBottom: "12px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <span
                          style={{
                            width: "14px",
                            height: "14px",
                            borderRadius: "4px",
                            background: chartColors[index % chartColors.length],
                            display: "inline-block",
                          }}
                        ></span>

                        <span>{item.name}</span>
                      </div>

                      <strong>
                        ₹{item.amount} ({percentage.toFixed(1)}%)
                      </strong>
                    </div>
                  );
                })}
              </div>

              <h3 style={{ textAlign: "center", marginTop: "20px" }}>
                Total: ₹{totalCategoryExpense}
              </h3>
            </div>

            {/* Bar Chart */}
            <div className="card" style={{ minWidth: 0 }}>
              <h3>Expense Comparison</h3>

              {categoryData.map((item, index) => {
                const percentage =
                  maxCategoryExpense > 0
                    ? (item.amount / maxCategoryExpense) * 100
                    : 0;

                return (
                  <div key={item.name} style={{ marginBottom: "20px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "8px",
                      }}
                    >
                      <strong>{item.name}</strong>
                      <strong>₹{item.amount}</strong>
                    </div>

                    <div
                      style={{
                        width: "100%",
                        height: "16px",
                        background: "#e5e5e5",
                        borderRadius: "20px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${percentage}%`,
                          height: "100%",
                          background: chartColors[index % chartColors.length],
                          borderRadius: "20px",
                          transition: "width 0.4s ease",
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Add Income */}
      <form className="expense-form" onSubmit={addIncome} noValidate>
        <h2>{editIncomeIndex === null ? "Add Income" : "Edit Income"}</h2>

        {formErrors.income && (
          <p className="form-error" role="alert">
            {formErrors.income}
          </p>
        )}

        <input
          type="text"
          name="name"
          placeholder="Income Source"
          value={income.name}
          onChange={handleIncomeChange}
          required
        />

        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={income.amount}
          onChange={handleIncomeChange}
          required
        />

        <input
          type="date"
          name="date"
          value={income.date}
          onChange={handleIncomeChange}
          required
        />

        <button type="submit">
          {editIncomeIndex === null ? "Add Income" : "Update Income"}
        </button>
      </form>

      {/* Add Expense */}
      <form className="expense-form" onSubmit={addExpense} noValidate>
        <h2>{editIndex === null ? "Add Expense" : "Edit Expense"}</h2>

        {formErrors.expense && (
          <p className="form-error" role="alert">
            {formErrors.expense}
          </p>
        )}

        <input
          type="text"
          name="name"
          placeholder="Expense Name"
          value={expense.name}
          onChange={handleExpenseChange}
          required
        />

        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={expense.amount}
          onChange={handleExpenseChange}
          required
        />

        <select
          name="category"
          value={expense.category}
          onChange={handleExpenseChange}
          required
        >
          <option value="">Select Category</option>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Shopping">Shopping</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Bills">Bills</option>
          <option value="Health">Health</option>
          <option value="Others">Others</option>
        </select>

        <input
          type="date"
          name="date"
          value={expense.date}
          onChange={handleExpenseChange}
          required
        />

        <button type="submit">
          {editIndex === null ? "Add Expense" : "Update Expense"}
        </button>
      </form>

      {/* Income History */}
      <div className="expense-list">
        <h2>Income History</h2>

        <table>
          <thead>
            <tr>
              <th>Income Source</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentIncomes.length === 0 ? (
              <tr>
                <td colSpan="4">No income records found.</td>
              </tr>
            ) : (
              currentIncomes.map((item) => (
                <tr key={item.originalIndex}>
                  <td>{item.name}</td>
                  <td>₹{item.amount}</td>
                  <td>{item.date}</td>
                  <td>
                    <button
                      onClick={() => editIncome(item.originalIndex)}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteIncome(item.originalIndex)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div style={{ marginTop: "20px", textAlign: "center" }}>
          <button
            type="button"
            disabled={incomePage === 1}
            onClick={() => setIncomePage(incomePage - 1)}
          >
            Previous
          </button>

          <span style={{ margin: "0 15px" }}>
            Page {incomePage} of {totalIncomePages || 1}
          </span>

          <button
            type="button"
            disabled={
              totalIncomePages === 0 || incomePage >= totalIncomePages
            }
            onClick={() => setIncomePage(incomePage + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {/* Expense History */}
      <div className="expense-list">
        <h2>Expense History</h2>

        <button type="button" onClick={exportExpenses}>
          Export Expenses to CSV
        </button>

        <input
          type="text"
          placeholder="Search Expense"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setExpensePage(1);
          }}
        />

        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setExpensePage(1);
          }}
        >
          <option value="All">All Categories</option>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Shopping">Shopping</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Bills">Bills</option>
          <option value="Health">Health</option>
          <option value="Others">Others</option>
        </select>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            setExpensePage(1);
          }}
        />

        <button
          type="button"
          onClick={() => {
            setSearchTerm("");
            setSelectedCategory("All");
            setSelectedDate("");
            setExpensePage(1);
          }}
        >
          Clear Filters
        </button>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentExpenses.length === 0 ? (
              <tr>
                <td colSpan="5">No expense records found.</td>
              </tr>
            ) : (
              currentExpenses.map((item) => (
                <tr key={item.originalIndex}>
                  <td>
                    {item.name}
                    {item.recurringId && " 🔁"}
                  </td>

                  <td>₹{item.amount}</td>
                  <td>{item.category}</td>
                  <td>{item.date}</td>

                  <td>
                    <button
                      onClick={() => editExpense(item.originalIndex)}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteExpense(item.originalIndex)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div style={{ marginTop: "20px", textAlign: "center" }}>
          <button
            type="button"
            disabled={expensePage === 1}
            onClick={() => setExpensePage(expensePage - 1)}
          >
            Previous
          </button>

          <span style={{ margin: "0 15px" }}>
            Page {expensePage} of {totalExpensePages || 1}
          </span>

          <button
            type="button"
            disabled={
              totalExpensePages === 0 ||
              expensePage >= totalExpensePages
            }
            onClick={() => setExpensePage(expensePage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;