package com.exl.dashboard.repository;

import com.exl.dashboard.model.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    @Query("SELECT e FROM Employee e WHERE " +
            "(:search IS NULL OR LOWER(e.employeeName) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(e.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(e.primarySkill) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:skill IS NULL OR LOWER(e.primarySkill) LIKE LOWER(CONCAT('%', :skill, '%')))")
    Page<Employee> searchEmployees(@Param("search") String search,
                                   @Param("skill") String skill,
                                   Pageable pageable);
}