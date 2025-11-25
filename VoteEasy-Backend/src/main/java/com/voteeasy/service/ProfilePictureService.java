package com.voteeasy.service;

import com.voteeasy.entity.User;
import com.voteeasy.exceptions.ResourceNotFoundException;
import com.voteeasy.exceptions.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Service class for handling profile picture operations.
 * 
 * @author VoteEasy Team
 * @version 1.0
 */
@Service
@Slf4j
public class ProfilePictureService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    private static final String[] ALLOWED_CONTENT_TYPES = {
        "image/jpeg", "image/png", "image/gif", "image/jpg"
    };

    @Value("${app.upload.dir:./uploads/profile-pictures}")
    private String uploadDirectory;

    @Value("${app.base.url:http://localhost:8085}")
    private String baseUrl;

    /**
     * Uploads and saves a profile picture for a user.
     */
    public String uploadProfilePicture(User user, MultipartFile file) {
        validateFile(file);
        
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDirectory);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique filename
            String fileExtension = getFileExtension(file.getOriginalFilename());
            String fileName = generateFileName(user.getId(), fileExtension);
            Path filePath = uploadPath.resolve(fileName);

            // Save file
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Generate public URL
            String fileUrl = baseUrl + "/api/images/profile-pictures/" + fileName;
            
            log.info("Profile picture uploaded for user {}: {}", user.getUsername(), fileName);
            return fileUrl;

        } catch (IOException e) {
            log.error("Failed to upload profile picture for user {}: {}", user.getUsername(), e.getMessage());
            throw new ValidationException("Failed to upload profile picture: " + e.getMessage());
        }
    }

    /**
     * Deletes a user's profile picture.
     */
    public void deleteProfilePicture(User user) {
        if (user.getProfilePictureKey() == null) {
            return; // No profile picture to delete
        }

        try {
            Path filePath = Paths.get(uploadDirectory, user.getProfilePictureKey());
            if (Files.exists(filePath)) {
                Files.delete(filePath);
                log.info("Profile picture deleted for user {}: {}", user.getUsername(), user.getProfilePictureKey());
            }
        } catch (IOException e) {
            log.error("Failed to delete profile picture for user {}: {}", user.getUsername(), e.getMessage());
            throw new ValidationException("Failed to delete profile picture: " + e.getMessage());
        }
    }

    /**
     * Validates the uploaded file.
     */
    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ValidationException("Profile picture file is required");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ValidationException("File size must be less than 5MB");
        }

        String contentType = file.getContentType();
        boolean isValidContentType = false;
        for (String allowedType : ALLOWED_CONTENT_TYPES) {
            if (allowedType.equals(contentType)) {
                isValidContentType = true;
                break;
            }
        }

        if (!isValidContentType) {
            throw new ValidationException(
                "Unsupported file type. Only JPEG, PNG, and GIF images are allowed"
            );
        }
    }

    /**
     * Generates a unique filename for the profile picture.
     */
    private String generateFileName(Long userId, String extension) {
        String uuid = UUID.randomUUID().toString();
        return "user_" + userId + "_" + uuid + extension;
    }

    /**
     * Extracts file extension from filename.
     */
    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return ".jpg"; // Default extension
        }
        return filename.substring(filename.lastIndexOf("."));
    }

    /**
     * Gets the file path for a profile picture.
     */
    public Path getFilePath(String filename) {
        return Paths.get(uploadDirectory, filename);
    }
}