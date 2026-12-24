import API from "./api";

// Add Income
export const addIncome = async (income) => {
    const response = await API.post("/incomes", income);
    return response.data;
};

// Get All Incomes
export const getAllIncomes = async () => {
    const response = await API.get("/incomes");
    return response.data;
};

// Get Income By ID
export const getIncomeById = async (id) => {
    const response = await API.get(`/incomes/${id}`);
    return response.data;
};

// Update Income
export const updateIncome = async (id, income) => {
    const response = await API.put(`/incomes/${id}`, income);
    return response.data;
};

// Delete Income
export const deleteIncome = async (id) => {
    const response = await API.delete(`/incomes/${id}`);
    return response.data;
};
