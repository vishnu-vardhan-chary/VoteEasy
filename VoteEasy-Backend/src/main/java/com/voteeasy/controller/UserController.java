package com.voteeasy.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.voteeasy.dto.PasswordChangeDto;
import com.voteeasy.dto.ProfileUpdateDto;
import com.voteeasy.dto.UserProfileDto;
import com.voteeasy.dto.VoteResponseDto;
import com.voteeasy.entity.User;
import com.voteeasy.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * REST Controller for user management operations.
 * 
 * @author VoteEasy Team
 * @version 1.0
 */
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {
    
    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserProfileDto> getProfile() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.findByUsername(username);
        UserProfileDto profile = UserProfileDto.fromUser(user);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserProfileDto> updateProfile(@Valid @RequestBody ProfileUpdateDto updateDto) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.findByUsername(username);
        
        User updatedUser = userService.updateUserProfile(user.getId(), updateDto);
        return ResponseEntity.ok(UserProfileDto.fromUser(updatedUser));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody PasswordChangeDto passwordDto) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.findByUsername(username);
        
        userService.changePassword(user.getId(), passwordDto);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }

    @PostMapping(value = "/profile-picture", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserProfileDto> uploadProfilePicture(
            @RequestParam("profilePicture") MultipartFile file) {
        
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.findByUsername(username);
        
        User updatedUser = userService.uploadProfilePicture(user.getId(), file);
        return ResponseEntity.ok(UserProfileDto.fromUser(updatedUser));
    }

    @DeleteMapping("/profile-picture")
    public ResponseEntity<UserProfileDto> deleteProfilePicture() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.findByUsername(username);
        
        User updatedUser = userService.deleteProfilePicture(user.getId());
        return ResponseEntity.ok(UserProfileDto.fromUser(updatedUser));
    }

    @GetMapping("/votes")
    public ResponseEntity<?> getUserVotes() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            log.info("Getting votes for user: {}", username);
            
            User user = userService.findByUsername(username);
            List<VoteResponseDto> votes = userService.getUserVotes(user.getId())
                    .stream()
                    .map(VoteResponseDto::fromVote)
                    .toList();
            return ResponseEntity.ok(votes);
        } catch (Exception e) {
            log.error("Error getting user votes: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage(), "status", "failed")
            );
        }
    }
}