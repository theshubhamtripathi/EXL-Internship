package com.exl.dashboard.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record ProjectDTO(
        Long projectId,
        @NotBlank(message = "Project name is required") String projectName,
        String clientName,
        LocalDate startDate,
        LocalDate endDate,
        String status
) {}
