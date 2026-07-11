package com.library.controllers;

import com.library.models.Book;
import com.library.models.IssueRequest;
import com.library.models.User;
import com.library.repositories.BookRepository;
import com.library.repositories.IssueRequestRepository;
import com.library.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "http://localhost:5173")
public class IssueController {

    @Autowired
    private IssueRequestRepository issueRequestRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    // 1. Submit a new book issue request (triggered by the UI Request button)
    @PostMapping("/request")
    public ResponseEntity<?> requestBook(@RequestBody Map<String, Long> requestPayload) {
        Long userId = requestPayload.get("userId");
        Long bookId = requestPayload.get("bookId");

        Optional<User> userOpt = userRepository.findById(userId);
        Optional<Book> bookOpt = bookRepository.findById(bookId);

        if (!userOpt.isPresent() || !bookOpt.isPresent()) {
            return ResponseEntity.badRequest().body("User or Book not found!");
        }

        IssueRequest issueRequest = new IssueRequest();
        issueRequest.setUser(userOpt.get());
        issueRequest.setBook(bookOpt.get());
        issueRequest.setStatus("PENDING"); // Pending admin approval matching old Flask workflow
        issueRequest.setIssueDate(LocalDate.now());

        IssueRequest savedRequest = issueRequestRepository.save(issueRequest);
        return ResponseEntity.ok(savedRequest);
    }

    // 2. Fetch all requests for a specific user profile tracking view
    @GetMapping("/user/{userId}")
    public List<IssueRequest> getUserRequests(@PathVariable Long userId) {
        return issueRequestRepository.findByUserId(userId);
    }

    // 3. Admin endpoint to change request status (APPROVE, REJECT, RETURNED)
    @PutMapping("/{requestId}/status")
    public ResponseEntity<?> updateRequestStatus(@PathVariable Long requestId, @RequestParam String status) {
        Optional<IssueRequest> requestOpt = issueRequestRepository.findById(requestId);
        
        if (!requestOpt.isPresent()) {
            return ResponseEntity.badRequest().body("Request tracking ID not found!");
        }

        IssueRequest request = requestOpt.get();
        request.setStatus(status.toUpperCase());
        
        if ("APPROVED".equalsIgnoreCase(status)) {
            request.setReturnDate(LocalDate.now().plusDays(7)); // Automatically grants a 7-day checkout window
        }

        issueRequestRepository.save(request);
        return ResponseEntity.ok(request);
    }
}