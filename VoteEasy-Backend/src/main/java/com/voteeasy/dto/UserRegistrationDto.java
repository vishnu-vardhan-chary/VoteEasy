
package com.voteeasy.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
<<<<<<< HEAD
=======
import jakarta.validation.constraints.Size;
>>>>>>> 6b44b08 (updated features)
import lombok.Data;

@Data
public class UserRegistrationDto {
<<<<<<< HEAD
    @NotBlank
    private String username;
    
    @NotBlank
    private String password;
    
    @Email
    private String email;
    
    private String firstName;
=======
    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 20, message = "Username must be between 3 and 20 characters")
    private String username;
    
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    
    @NotBlank(message = "First name is required")
    private String firstName;
    
    @NotBlank(message = "Last name is required")
>>>>>>> 6b44b08 (updated features)
    private String lastName;
}