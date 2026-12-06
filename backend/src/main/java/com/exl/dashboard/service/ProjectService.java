package com.exl.dashboard.service;

import com.exl.dashboard.dto.ProjectDTO;
import com.exl.dashboard.model.Project;
import com.exl.dashboard.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {
    private final ProjectRepository repository;

    public ProjectService(ProjectRepository repository) {
        this.repository = repository;
    }

    public List<ProjectDTO> getAll() {
        return repository.findAll().stream().map(this::toDTO).toList();
    }

    public ProjectDTO create(ProjectDTO dto) {
        Project p = new Project();
        p.setProjectName(dto.projectName());
        p.setClientName(dto.clientName());
        p.setStartDate(dto.startDate());
        p.setEndDate(dto.endDate());
        p.setStatus(dto.status());
        return toDTO(repository.save(p));
    }

    public ProjectDTO update(Long id, ProjectDTO dto) {
        Project p = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found: " + id));
        p.setProjectName(dto.projectName());
        p.setClientName(dto.clientName());
        p.setStartDate(dto.startDate());
        p.setEndDate(dto.endDate());
        p.setStatus(dto.status());
        return toDTO(repository.save(p));
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }

    private ProjectDTO toDTO(Project p) {
        return new ProjectDTO(p.getProjectId(), p.getProjectName(), p.getClientName(), p.getStartDate(), p.getEndDate(), p.getStatus());
    }
}