package com.library.repositories;

import com.library.models.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {
    // Helps filter books easily by their section ID for your UI category views
    List<Book> findBySectionId(Long sectionId);
}