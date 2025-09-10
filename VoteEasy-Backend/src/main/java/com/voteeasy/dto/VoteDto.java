
package com.voteeasy.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VoteDto {
    @NotNull
    private Long electionId;
    
    @NotNull
    private Long candidateId;
}