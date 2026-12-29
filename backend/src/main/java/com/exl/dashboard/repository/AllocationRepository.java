package com.exl.dashboard.repository;

import com.exl.dashboard.model.Allocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AllocationRepository extends JpaRepository<Allocation, Long> {
    List<Allocation> findByEmployeeEmployeeIdAndStatus(Long employeeId, String status);
    List<Allocation> findByStatus(String status);
}