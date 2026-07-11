package com.library.controllers;

import com.library.models.Section;
import com.library.repositories.SectionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sections")
@CrossOrigin(origins = "http://localhost:5173")
public class SectionController {

    @Autowired
    private SectionRepository sectionRepository;

    // Fetch all library sections (Sci-Fi, Action, Adventure, etc.)
    @GetMapping
    public List<Section> getAllSections() {
        return sectionRepository.findAll();
    }

    // Create a new library section (Admin feature)
    @PostMapping
    public Section createSection(@RequestBody Section section) {
        return sectionRepository.save(section);
    }
}