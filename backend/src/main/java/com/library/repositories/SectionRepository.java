package com.library.repositories;

import com.library.models.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SectionRepository extends JpaRepository<Section, Long> {
    // This interface inherits findById, findAll, save, and delete automatically!
}