
package com.voteeasy.dto;

import java.time.LocalDateTime;
import java.util.List;

<<<<<<< HEAD
import jakarta.validation.constraints.NotBlank;
=======
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
>>>>>>> 6b44b08 (updated features)
import lombok.Data;

@Data
public class ElectionDto {
<<<<<<< HEAD
    private Long id;
    
    @NotBlank
    private String title;
    
    private String description;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
=======
    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 100, message = "Title must be between 5 and 100 characters")
    private String title;
    
    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 500, message = "Description must be between 10 and 500 characters")
    private String description;
    
    @NotNull(message = "Start time is required")
    @Future(message = "Start time must be in the future")
    private LocalDateTime startTime;
    
    @NotNull(message = "End time is required")
    @Future(message = "End time must be in the future")
    private LocalDateTime endTime;
    
>>>>>>> 6b44b08 (updated features)
    private List<CandidateDto> candidates;
}