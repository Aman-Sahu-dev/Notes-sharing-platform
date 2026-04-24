package com.example.notes.Model;

import com.example.notes.Notes.Note;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;
    private String name;
    @Column(name = "username" , nullable = false)
    private String username;
    @Column(name = "email",unique = true,nullable = false)
    private String email;
    @Column(name = "password",nullable = false)
    private String password;
    private String phone;
    @Column(name ="role")
    private String role = "User";
    @OneToMany(mappedBy = "user",cascade = CascadeType.ALL)
    private List<Note> notes;
}
