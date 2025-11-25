<<<<<<< HEAD
=======

>>>>>>> 6b44b08 (updated features)
package com.voteeasy.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.voteeasy.dto.VoteDto;
import com.voteeasy.entity.User;
import com.voteeasy.entity.Vote;
import com.voteeasy.service.UserService;
import com.voteeasy.service.VotingService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

<<<<<<< HEAD
=======

>>>>>>> 6b44b08 (updated features)
@RestController
@RequestMapping("/api/votes")
@RequiredArgsConstructor
@Slf4j
public class VoteController {
    private final VotingService votingService;
    private final UserService userService;

    @PostMapping
    public ResponseEntity<?> castVote(@Valid @RequestBody VoteDto voteDto) {
        try {
            // Get the username from security context
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            log.info("Casting vote for user: {}", username);
            
            // Load the user from database
            User user = userService.findByUsername(username);
            
            Vote vote = votingService.castVote(user, voteDto.getElectionId(), voteDto.getCandidateId());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Vote cast successfully");
            response.put("voteId", vote.getId());
            response.put("electionId", vote.getElection().getId());
            response.put("candidateId", vote.getCandidate().getId());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error casting vote: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage(), "status", "failed")
            );
        }
    }

    @GetMapping("/has-voted/{electionId}")
    public ResponseEntity<?> hasVoted(@PathVariable Long electionId) {
        try {
            // Get the username from security context
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            
            // Load the user from database
            User user = userService.findByUsername(username);
            
            boolean hasVoted = votingService.hasUserVoted(user.getId(), electionId);
            return ResponseEntity.ok(hasVoted);
        } catch (Exception e) {
            log.error("Error checking vote status: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage(), "status", "failed")
            );
        }
    }
}