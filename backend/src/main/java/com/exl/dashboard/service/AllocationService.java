package com.exl.dashboard.service;

import com.exl.dashboard.dto.AllocationDTO;
import com.exl.dashboard.model.Allocation;
import com.exl.dashboard.model.Employee;
import com.exl.dashboard.model.Project;
import com.exl.dashboard.repository.AllocationRepository;
import com.exl.dashboard.repository.EmployeeRepository;
import com.exl.dashboard.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AllocationService {
    private final AllocationRepository allocationRepo;
    private final EmployeeRepository employeeRepo;
    private final ProjectRepository projectRepo;

    public AllocationService(AllocationRepository allocationRepo,
                             EmployeeRepository employeeRepo,
                             ProjectRepository projectRepo) {
        this.allocationRepo = allocationRepo;
        this.employeeRepo = employeeRepo;
        this.projectRepo = projectRepo;
    }

    public List<AllocationDTO> getAll() {
        return allocationRepo.findAll().stream().map(this::toDTO).toList();
    }

    public AllocationDTO create(AllocationDTO dto) {
        Employee emp = employeeRepo.findById(dto.employeeId())
                .orElseThrow(() -> new IllegalArgumentException("Employee not found"));
        Project proj = projectRepo.findById(dto.projectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        String status = (dto.status() == null || dto.status().isBlank()) ? "Active" : dto.status();
        validateUtilization(emp.getEmployeeId(), dto.allocationPercentage(), status, null);

        Allocation allocation = new Allocation();
        allocation.setEmployee(emp);
        allocation.setProject(proj);
        allocation.setAllocationPercentage(dto.allocationPercentage());
        allocation.setRoleOnProject(dto.roleOnProject());
        allocation.setStartDate(dto.startDate());
        allocation.setEndDate(dto.endDate());
        allocation.setStatus(status);

        return toDTO(allocationRepo.save(allocation));
    }

    public AllocationDTO update(Long id, AllocationDTO dto) {
        Allocation allocation = allocationRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Allocation not found"));
        Employee emp = employeeRepo.findById(dto.employeeId())
                .orElseThrow(() -> new IllegalArgumentException("Employee not found"));
        Project proj = projectRepo.findById(dto.projectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        String status = (dto.status() == null || dto.status().isBlank()) ? "Active" : dto.status();
        validateUtilization(emp.getEmployeeId(), dto.allocationPercentage(), status, id);

        allocation.setEmployee(emp);
        allocation.setProject(proj);
        allocation.setAllocationPercentage(dto.allocationPercentage());
        allocation.setRoleOnProject(dto.roleOnProject());
        allocation.setStartDate(dto.startDate());
        allocation.setEndDate(dto.endDate());
        allocation.setStatus(status);

        return toDTO(allocationRepo.save(allocation));
    }

    public void delete(Long id) {
        allocationRepo.deleteById(id);
    }

    private void validateUtilization(Long employeeId, Integer newPct, String status, Long excludeAllocationId) {
        if (!"Active".equalsIgnoreCase(status)) return;

        List<Allocation> activeList = allocationRepo.findByEmployeeEmployeeIdAndStatus(employeeId, "Active");
        int currentTotal = 0;
        for (Allocation a : activeList) {
            if (excludeAllocationId != null && a.getAllocationId().equals(excludeAllocationId)) {
                continue;
            }
            currentTotal += a.getAllocationPercentage();
        }
        if (currentTotal + newPct > 100) {
            throw new IllegalArgumentException(
                    "Allocation exceeds 100% capacity. Current active allocation: " + currentTotal + "%"
            );
        }
    }

    private AllocationDTO toDTO(Allocation a) {
        return new AllocationDTO(
                a.getAllocationId(),
                a.getEmployee().getEmployeeId(),
                a.getEmployee().getEmployeeName(),
                a.getEmployee().getPrimarySkill(),
                a.getProject().getProjectId(),
                a.getProject().getProjectName(),
                a.getAllocationPercentage(),
                a.getRoleOnProject(),
                a.getStartDate(),
                a.getEndDate(),
                a.getStatus()
        );
    }
}