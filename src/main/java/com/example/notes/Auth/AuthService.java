package com.example.notes.Auth;
import com.example.notes.Auth.dto.AuthResponse;
import com.example.notes.Auth.dto.LoginRequest;
import com.example.notes.Auth.dto.RegisterRequest;
import com.example.notes.Model.User;
import com.example.notes.Security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
@RequiredArgsConstructor
@Service
public class AuthService {
    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest request){
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getNumber())
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("User")
                .build();
        authRepository.save(user);
        String token = jwtUtil.generateToken(user.getUsername());
        return new AuthResponse(token);
    }

    public AuthResponse login(LoginRequest request){
        User user = null;
    if(request.getUsername() != null && !request.getUsername().isBlank()){
        user = authRepository.findByUsername(request.getUsername()).orElseThrow(() -> new RuntimeException("User not found"));
    }else if(request.getEmail() != null && !request.getEmail().isBlank()){
        user = authRepository.findByEmail(request.getEmail()).orElseThrow(() -> new RuntimeException("User not found"));
    }else {
        throw new RuntimeException("please fill the email/username and password correctly");
    }
    if(!passwordEncoder.matches(request.getPassword(),user.getPassword())){
        throw new RuntimeException("Invalid password");
    }
        String token = jwtUtil.generateToken(user.getUsername());
    return new AuthResponse(token);
    }


}
