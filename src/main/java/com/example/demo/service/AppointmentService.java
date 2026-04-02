package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.model.Appointment;
import com.example.demo.repository.AppointmentRepository;

import java.util.List;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository repo;

    public Appointment book(Appointment a) {
        List<Appointment> list = repo.findByServiceId(a.getServiceId());
        a.setQueueNumber(list.size() + 1);
        a.setStatus("PENDING");
        return repo.save(a);
    }

    public List<Appointment> getAll() {
        return repo.findAll();
    }

    public Appointment updateStatus(Long id, String status) {
        Appointment a = repo.findById(id).orElseThrow();
        a.setStatus(status);
        return repo.save(a);
    }
}