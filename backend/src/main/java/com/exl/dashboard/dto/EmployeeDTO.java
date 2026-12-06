package com.exl.dashboard.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record EmployeeDTO(
        Long employeeId,
        @NotBlank(message = "Name is required") String employeeName,
        @NotBlank @Email(message = "Valid email is required") String email,
        String designation,
        String primarySkill
) {}
