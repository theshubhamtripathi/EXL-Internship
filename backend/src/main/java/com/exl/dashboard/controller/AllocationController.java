package com.exl.dashboard.controller;

import com.exl.dashboard.dto.AllocationDTO;
import com.exl.dashboard.service.AllocationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/allocations")
public class AllocationController {
    private final AllocationService service;

    public AllocationController(AllocationService service) {
        this.service = service;
    }

    @GetMapping
    public List<AllocationDTO> getAll() {
        return service.getAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public AllocationDTO create(@Valid @RequestBody AllocationDTO dto) {
        return service.create(dto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public AllocationDTO update(@PathVariable Long id, @Valid @RequestBody AllocationDTO dto) {
        return service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}