
package com.voteeasy.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
<<<<<<< HEAD
=======
import org.springframework.web.bind.annotation.PutMapping;
>>>>>>> 6b44b08 (updated features)
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.voteeasy.dto.ElectionDto;
<<<<<<< HEAD
=======
import com.voteeasy.dto.ElectionUpdateDto;
>>>>>>> 6b44b08 (updated features)
import com.voteeasy.entity.Election;
import com.voteeasy.service.ElectionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/elections")
@RequiredArgsConstructor
public class ElectionController {
    private final ElectionService electionService;

    @GetMapping
    public ResponseEntity<List<Election>> getAllElections() {
        return ResponseEntity.ok(electionService.getAllElections());
    }

    @GetMapping("/ongoing")
    public ResponseEntity<List<Election>> getOngoingElections() {
        return ResponseEntity.ok(electionService.getOngoingElections());
    }

    @GetMapping("/completed")
    public ResponseEntity<List<Election>> getCompletedElections() {
        return ResponseEntity.ok(electionService.getCompletedElections());
    }

<<<<<<< HEAD
=======
    @GetMapping("/upcoming")
    public ResponseEntity<List<Election>> getUpcomingElections() {
        return ResponseEntity.ok(electionService.getUpcomingElections());
    }

>>>>>>> 6b44b08 (updated features)
    @GetMapping("/{id}")
    public ResponseEntity<Election> getElection(@PathVariable Long id) {
        return ResponseEntity.ok(electionService.getElectionById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Election> createElection(@Valid @RequestBody ElectionDto electionDto) {
<<<<<<< HEAD
        return ResponseEntity.ok(electionService.createElection(electionDto));
=======
        Election election = electionService.createElection(electionDto);
        return ResponseEntity.ok(election);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Election> updateElection(
            @PathVariable Long id,
            @Valid @RequestBody ElectionUpdateDto updateDto) {
        Election election = electionService.updateElection(id, updateDto);
        return ResponseEntity.ok(election);
>>>>>>> 6b44b08 (updated features)
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteElection(@PathVariable Long id) {
        electionService.deleteElection(id);
        return ResponseEntity.ok("Election deleted successfully");
    }
}