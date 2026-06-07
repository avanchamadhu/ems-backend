package com.ems.service;

import com.ems.entity.Employee;
import com.ems.exception.BadRequestException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Employee> getAllEmployees(String search, String department, String status) {
        Employee.Status empStatus = null;
        if (status != null && !status.isBlank()) {
            try { empStatus = Employee.Status.valueOf(status.toUpperCase()); } catch (Exception ignored) {}
        }
        if ((search == null || search.isBlank()) && (department == null || department.isBlank()) && empStatus == null) {
            return employeeRepository.findAll();
        }
        return employeeRepository.findByFilters(
                (search == null || search.isBlank()) ? null : search,
                (department == null || department.isBlank()) ? null : department,
                empStatus);
    }

    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));
    }

    public Employee createEmployee(Employee employee) {
        if (employee.getEmail() != null && employeeRepository.findByEmail(employee.getEmail()).isPresent()) {
            throw new BadRequestException("Employee with email already exists: " + employee.getEmail());
        }
        employee.setEmpCode(generateEmpCode());
        if (employee.getJoinDate() == null) employee.setJoinDate(LocalDate.now());
        return employeeRepository.save(employee);
    }

    public Employee updateEmployee(Long id, Employee updatedData) {
        Employee existing = getEmployeeById(id);
        existing.setFirstName(updatedData.getFirstName());
        existing.setLastName(updatedData.getLastName());
        existing.setPhone(updatedData.getPhone());
        existing.setDepartment(updatedData.getDepartment());
        existing.setDesignation(updatedData.getDesignation());
        existing.setSalary(updatedData.getSalary());
        existing.setAddress(updatedData.getAddress());
        existing.setJoinDate(updatedData.getJoinDate());
        if (updatedData.getStatus() != null) existing.setStatus(updatedData.getStatus());
        return employeeRepository.save(existing);
    }

    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee", "id", id);
        }
        employeeRepository.deleteById(id);
    }

    public List<Employee> getActiveEmployees() {
        return employeeRepository.findByStatus(Employee.Status.ACTIVE);
    }

    private String generateEmpCode() {
        long count = employeeRepository.count() + 1;
        return String.format("EMP%04d", count);
    }
}
