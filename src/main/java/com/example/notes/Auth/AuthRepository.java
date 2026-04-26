package com.example.notes.Auth;
import com.example.notes.Model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthRepository extends JpaRepository<User,Long>{
    Optional<User> findByEmail(String email);
     Optional<User> findByUsername(String username);
}
