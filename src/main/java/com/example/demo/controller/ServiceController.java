package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.model.ServiceEntity;
import com.example.demo.repository.ServiceRepository;

import java.util.List;

@RestController
@RequestMapping("/services")
@CrossOrigin
public class ServiceController {

    @Autowired
    private ServiceRepository repo;

    @PostMapping
    public ServiceEntity add(@RequestBody ServiceEntity s) {
        return repo.save(s);
    }

    @GetMapping
    public List<ServiceEntity> getAll() {
        return repo.findAll();
    }
}