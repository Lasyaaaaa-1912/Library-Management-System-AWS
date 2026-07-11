package com.library.repositories;

import com.library.models.IssueRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IssueRequestRepository extends JpaRepository<IssueRequest, Long> {
    // Helps retrieve all book request histories for a specific user profile
    List<IssueRequest> findByUserId(Long userId);
}