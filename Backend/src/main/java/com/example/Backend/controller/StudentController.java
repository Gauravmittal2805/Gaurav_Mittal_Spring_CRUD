package com.example.Backend.controller;

import com.example.Backend.model.Student;
import com.example.Backend.service.StudentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    @PostMapping
    public String create(@RequestBody Student s) {
        service.create(s);
        return "Created";
    }

    @GetMapping
    public List<Student> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Student get(@PathVariable int id) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public String update(@PathVariable int id, @RequestBody Student s) {
        service.update(id, s);
        return "Updated";
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable int id) {
        service.delete(id);
        return "Deleted";
    }
}
