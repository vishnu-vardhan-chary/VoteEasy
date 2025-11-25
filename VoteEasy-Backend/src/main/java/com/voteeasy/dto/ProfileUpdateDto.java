
package com.voteeasy.dto;

import jakarta.validation.constraints.Email;
import lombok.Data;

@Data
public class ProfileUpdateDto {
    @Email(message = "Email should be valid")
    private String email;
    
    private String firstName;
    private String lastName;
}