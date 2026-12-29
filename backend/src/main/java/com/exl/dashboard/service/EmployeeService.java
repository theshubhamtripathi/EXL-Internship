package com.exl.dashboard.service;

import com.exl.dashboard.dto.EmployeeDTO;
import com.exl.dashboard.model.Employee;
import com.exl.dashboard.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import java.util.List;

@Service
public class EmployeeService {
    private final EmployeeRepository repository;

    public EmployeeService(EmployeeRepository repository) {
        this.repository = repository;
    }

    public List<EmployeeDTO> getAll() {
        return repository.findAll().stream().map(this::toDTO).toList();
    }

    public EmployeeDTO getById(Long id) {
        Employee emp = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found: " + id));
        return toDTO(emp);
    }

    public EmployeeDTO create(EmployeeDTO dto) {
        Employee emp = new Employee();
        emp.setEmployeeName(dto.employeeName());
        emp.setEmail(dto.email());
        emp.setDesignation(dto.designation());
        emp.setPrimarySkill(dto.primarySkill());
        return toDTO(repository.save(emp));
    }

    public EmployeeDTO update(Long id, EmployeeDTO dto) {
        Employee emp = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found: " + id));
        emp.setEmployeeName(dto.employeeName());
        emp.setEmail(dto.email());
        emp.setDesignation(dto.designation());
        emp.setPrimarySkill(dto.primarySkill());
        return toDTO(repository.save(emp));
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }

    private EmployeeDTO toDTO(Employee e) {
        return new EmployeeDTO(e.getEmployeeId(), e.getEmployeeName(), e.getEmail(), e.getDesignation(), e.getPrimarySkill());
    }

    public Page<EmployeeDTO> search(String search, String skill, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        String cleanSkill = (skill == null || skill.isBlank()) ? null : skill.trim();
        return repository.searchEmployees(cleanSearch, cleanSkill, PageRequest.of(page, size))
                .map(this::toDTO);
    }

}