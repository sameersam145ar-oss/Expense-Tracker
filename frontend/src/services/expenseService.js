import API from "./api";

// Add Expense
export const addExpense = async (expense) => {
    const response = await API.post("/expenses", expense);
    return response.data;
};

// Get All Expenses
export const getAllExpenses = async () => {
    const response = await API.get("/expenses");
    return response.data;
};

// Get Expense By ID
export const getExpenseById = async (id) => {
    const response = await API.get(`/expenses/${id}`);
    return response.data;
};

// Update Expense
export const updateExpense = async (id, expense) => {
    const response = await API.put(`/expenses/${id}`, expense);
    return response.data;
};

// Delete Expense
export const deleteExpense = async (id) => {
    const response = await API.delete(`/expenses/${id}`);
    return response.data;
};