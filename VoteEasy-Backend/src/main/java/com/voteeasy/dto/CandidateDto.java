
package com.voteeasy.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CandidateDto {
    private Long id;
    
    @NotBlank
    private String name;
    
    private String description;
    private Integer voteCount;
}