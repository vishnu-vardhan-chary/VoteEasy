
package com.voteeasy.service;

<<<<<<< HEAD
import com.voteeasy.dto.UserRegistrationDto;
import com.voteeasy.entity.User;
import com.voteeasy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
=======
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.voteeasy.dto.PasswordChangeDto;
import com.voteeasy.dto.ProfileUpdateDto;
import com.voteeasy.dto.UserRegistrationDto;
import com.voteeasy.entity.User;
import com.voteeasy.entity.Vote;
import com.voteeasy.exceptions.ResourceNotFoundException;
import com.voteeasy.exceptions.ValidationException;
import com.voteeasy.repository.UserRepository;
import com.voteeasy.repository.VoteRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {
    private final UserRepository userRepository;
    private final VoteRepository voteRepository;
    private final PasswordEncoder passwordEncoder;
    private final ProfilePictureService profilePictureService;
>>>>>>> 6b44b08 (updated features)

    @Transactional
    public User registerUser(UserRegistrationDto registrationDto) {
        if (userRepository.existsByUsername(registrationDto.getUsername())) {
<<<<<<< HEAD
            throw new RuntimeException("Username already exists");
        }

=======
            throw new ValidationException("Username already exists");
        }

        if (userRepository.existsByEmail(registrationDto.getEmail())) {
            throw new ValidationException("Email already registered");
        }

        User.UserRole role = userRepository.count() == 0 ? 
            User.UserRole.ADMIN : User.UserRole.VOTER;

>>>>>>> 6b44b08 (updated features)
        User user = User.builder()
                .username(registrationDto.getUsername())
                .password(passwordEncoder.encode(registrationDto.getPassword()))
                .email(registrationDto.getEmail())
                .firstName(registrationDto.getFirstName())
                .lastName(registrationDto.getLastName())
<<<<<<< HEAD
                .role(User.UserRole.VOTER)
=======
                .role(role)
>>>>>>> 6b44b08 (updated features)
                .build();

        return userRepository.save(user);
    }

    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
<<<<<<< HEAD
                .orElseThrow(() -> new RuntimeException("User not found"));
=======
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
    }

    @Transactional
    public User updateUserProfile(Long userId, ProfileUpdateDto updateDto) {
        User user = findById(userId);
        
        if (updateDto.getEmail() != null && !updateDto.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(updateDto.getEmail())) {
                throw new ValidationException("Email already registered");
            }
            user.setEmail(updateDto.getEmail());
        }
        
        if (updateDto.getFirstName() != null) {
            user.setFirstName(updateDto.getFirstName());
        }
        
        if (updateDto.getLastName() != null) {
            user.setLastName(updateDto.getLastName());
        }
        
        user = userRepository.save(user);
        // Refresh the user to get updated data
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    @Transactional
    public void changePassword(Long userId, PasswordChangeDto passwordDto) {
        if (!passwordDto.getNewPassword().equals(passwordDto.getConfirmPassword())) {
            throw new ValidationException("New passwords do not match");
        }
        
        User user = findById(userId);
        
        if (!passwordEncoder.matches(passwordDto.getCurrentPassword(), user.getPassword())) {
            throw new ValidationException("Current password is incorrect");
        }
        
        user.setPassword(passwordEncoder.encode(passwordDto.getNewPassword()));
        userRepository.save(user);
    }
    
    
    /**
     * Uploads a profile picture for a user.
     */
    @Transactional
    public User uploadProfilePicture(Long userId, MultipartFile file) {
        User user = findById(userId);
        
        // Delete old profile picture if exists
        if (user.hasProfilePicture()) {
            profilePictureService.deleteProfilePicture(user);
        }
        
        // Upload new profile picture
        String profilePictureUrl = profilePictureService.uploadProfilePicture(user, file);
        String profilePictureKey = extractFileNameFromUrl(profilePictureUrl);
        
        user.setProfilePictureUrl(profilePictureUrl);
        user.setProfilePictureKey(profilePictureKey);
        
        return userRepository.save(user);
    }

    /**
     * Deletes a user's profile picture.
     */
    @Transactional
    public User deleteProfilePicture(Long userId) {
        User user = findById(userId);
        
        if (!user.hasProfilePicture()) {
            throw new ValidationException("User does not have a profile picture");
        }
        
        profilePictureService.deleteProfilePicture(user);
        
        user.setProfilePictureUrl(null);
        user.setProfilePictureKey(null);
        
        return userRepository.save(user);
    }
    

    /**
     * Extracts filename from URL.
     */
    private String extractFileNameFromUrl(String url) {
        if (url == null) return null;
        return url.substring(url.lastIndexOf("/") + 1);
    }
    

    public List<Vote> getUserVotes(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        
        // Eagerly fetch votes with election and candidate data
        return voteRepository.findAll().stream()
                .filter(vote -> vote.getVoter().getId().equals(userId))
                .peek(vote -> {
                    // Initialize lazy loaded entities
                    if (vote.getElection() != null) {
                        vote.getElection().getTitle(); // Trigger initialization
                    }
                    if (vote.getCandidate() != null) {
                        vote.getCandidate().getName(); // Trigger initialization
                    }
                })
                .toList();
>>>>>>> 6b44b08 (updated features)
    }
}