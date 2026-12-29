package com.exl.dashboard.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record AllocationDTO(
        Long allocationId,
        @NotNull(message = "Employee ID is required") Long employeeId,
        String employeeName,
        String primarySkill,
        @NotNull(message = "Project ID is required") Long projectId,
        String projectName,
        @NotNull @Min(1) @Max(100) Integer allocationPercentage,
        String roleOnProject,
        LocalDate startDate,
        LocalDate endDate,
        String status
) {}