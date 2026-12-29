package com.exl.dashboard.dto;

import java.util.Map;

public record DashboardAnalyticsDTO(
        long totalEmployees,
        long totalProjects,
        long activeProjects,
        long activeAllocations,
        double averageUtilization,
        Map<String, Long> skillDistribution,
        Map<String, Long> projectAllocationCounts
) {}