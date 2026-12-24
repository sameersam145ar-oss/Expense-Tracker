package org.example.expensetrackerbackend.service;

import org.example.expensetrackerbackend.entity.Income;
import org.example.expensetrackerbackend.repository.IncomeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IncomeService {

    private final IncomeRepository incomeRepository;

    public IncomeService(IncomeRepository incomeRepository) {
        this.incomeRepository = incomeRepository;
    }

    // Add Income
    public Income addIncome(Income income) {
        return incomeRepository.save(income);
    }

    // Get All Income
    public List<Income> getAllIncomes() {
        return incomeRepository.findAll();
    }

    // Get Income By ID
    public Income getIncomeById(Long id) {
        return incomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Income not found"));
    }

    // Update Income
    public Income updateIncome(Long id, Income updatedIncome) {
        Income income = getIncomeById(id);

        income.setName(updatedIncome.getName());
        income.setAmount(updatedIncome.getAmount());
        income.setCategory(updatedIncome.getCategory());
        income.setDate(updatedIncome.getDate());

        return incomeRepository.save(income);
    }

    // Delete Income
    public void deleteIncome(Long id) {
        incomeRepository.deleteById(id);
    }
}