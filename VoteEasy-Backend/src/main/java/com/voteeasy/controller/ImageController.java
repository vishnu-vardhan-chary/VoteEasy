package com.voteeasy.controller;

import com.voteeasy.service.ProfilePictureService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Controller for serving profile pictures and other images.
 * 
 * @author VoteEasy Team
 * @version 1.0
 */
@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
@Slf4j
public class ImageController {

    private final ProfilePictureService profilePictureService;

    @GetMapping("/profile-pictures/{filename:.+}")
    public ResponseEntity<Resource> serveProfilePicture(@PathVariable String filename) {
        try {
            Path filePath = profilePictureService.getFilePath(filename);
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                String contentType = Files.probeContentType(filePath);
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }

                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, 
                                "inline; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            log.error("Error serving profile picture: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/default-avatar.png")
    public ResponseEntity<Resource> serveDefaultAvatar() {
        try {
            // You can create a default avatar image in your resources
            // For now, returning 404 - you can implement a proper default avatar
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error serving default avatar: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }
}