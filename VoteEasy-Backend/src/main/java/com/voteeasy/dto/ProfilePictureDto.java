package com.voteeasy.dto;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

/**
 * Data Transfer Object for profile picture upload.
 * 
 * @author VoteEasy Team
 * @version 1.0
 */
@Data
public class ProfilePictureDto {
    
    private MultipartFile profilePicture;
    
    /**
     * Validates the profile picture file.
     */
    public void validate() {
        if (profilePicture == null || profilePicture.isEmpty()) {
            throw new IllegalArgumentException("Profile picture file is required");
        }
        
        if (!isSupportedContentType(profilePicture.getContentType())) {
            throw new IllegalArgumentException(
                "Unsupported file type. Only JPEG, PNG, and GIF images are allowed"
            );
        }
        
        if (profilePicture.getSize() > 5 * 1024 * 1024) { // 5MB limit
            throw new IllegalArgumentException("File size must be less than 5MB");
        }
    }
    
    private boolean isSupportedContentType(String contentType) {
        return contentType != null && (
            contentType.equals("image/jpeg") ||
            contentType.equals("image/png") || 
            contentType.equals("image/gif") ||
            contentType.equals("image/jpg")
        );
    }
}