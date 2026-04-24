package com.example.notes.Auth.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String username;
    @Pattern(regexp = "^[0-9]{10}$")
    private String number;
    @Email
    private String email;
    @Size(min = 8,max = 3000 )
    private String password;

}
