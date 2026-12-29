package com.exl.dashboard.service;

import com.exl.dashboard.dto.DashboardAnalyticsDTO;
import com.exl.dashboard.model.Allocation;
import com.exl.dashboard.model.Employee;
import com.exl.dashboard.model.Project;
import com.exl.dashboard.repository.AllocationRepository;
import com.exl.dashboard.repository.EmployeeRepository;
import com.exl.dashboard.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {
    private final EmployeeRepository employeeRepo;
    private final ProjectRepository projectRepo;
    private final AllocationRepository allocationRepo;

    public AnalyticsService(EmployeeRepository employeeRepo,
                            ProjectRepository projectRepo,
                            AllocationRepository allocationRepo) {
        this.employeeRepo = employeeRepo;
        this.projectRepo = projectRepo;
        this.allocationRepo = allocationRepo;
    }

    public DashboardAnalyticsDTO getSummary() {
        List<Employee> employees = employeeRepo.findAll();
        List<Project> projects = projectRepo.findAll();
        List<Allocation> activeAllocations = allocationRepo.findByStatus("Active");

        long activeProjects = projects.stream()
                .filter(p -> "Active".equalsIgnoreCase(p.getStatus()))
                .count();

        Map<String, Long> skillDistribution = new HashMap<>();
        for (Employee e : employees) {
            String skill = (e.getPrimarySkill() == null || e.getPrimarySkill().isBlank())
                    ? "Unspecified" : e.getPrimarySkill().trim();
            skillDistribution.put(skill, skillDistribution.getOrDefault(skill, 0L) + 1);
        }

        Map<String, Long> projectAllocationCounts = new HashMap<>();
        int totalUtilizationSum = 0;
        for (Allocation a : activeAllocations) {
            String projName = a.getProject().getProjectName();
            projectAllocationCounts.put(projName, projectAllocationCounts.getOrDefault(projName, 0L) + 1);
            totalUtilizationSum += a.getAllocationPercentage();
        }

        double avgUtilization = employees.isEmpty()
                ? 0.0
                : Math.round(((double) totalUtilizationSum / employees.size()) * 10.0) / 10.0;

        return new DashboardAnalyticsDTO(
                employees.size(),
                projects.size(),
                activeProjects,
                activeAllocations.size(),
                avgUtilization,
                skillDistribution,
                projectAllocationCounts
        );
    }
}