package com.example.notes.Notes;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import com.example.notes.Model.User;
import lombok.NoArgsConstructor;

@Data
@Entity
@Builder
@Table(name = "notes")
@NoArgsConstructor
@AllArgsConstructor
public class Note {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;
    @Column(name ="title",nullable = false)
    private String title;
    @Column(name = "content")
    private String content;
    private LocalDateTime created_at;
    private LocalDateTime updated_at;

    @ManyToOne
    @JoinColumn(name = "user_id",nullable = false)
    private User user;
    @PrePersist
    public void prepersist(){
        this.created_at = LocalDateTime.now();
        this.updated_at = LocalDateTime.now();
    }
    @PreUpdate
    public void preUpdate(){
        this.updated_at = LocalDateTime.now();
    }
}
