package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.model.Appointment;
import com.example.demo.service.AppointmentService;

import java.util.List;

@RestController
@RequestMapping("/appointments")
@CrossOrigin
public class AppointmentController {

    @Autowired
    private AppointmentService service;

    @PostMapping
    public Appointment book(@RequestBody Appointment a) {
        return service.book(a);
    }

    @GetMapping
    public List<Appointment> getAll() {
        return service.getAll();
    }

    @PutMapping("/{id}")
    public Appointment update(@PathVariable Long id, @RequestParam String status) {
        return service.updateStatus(id, status);
    }
}