package com.example.notes.Notes.dto;

import com.example.notes.Notes.Note;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class NotesResponse {
    private long id;
    private String title;
    private String content;
    private LocalDateTime createdAt;
public NotesResponse(Note note){
    this.id = note.getId();
    this.title = note.getTitle();
    this.content = note.getContent();
    this.createdAt = note.getCreated_at();
}

}

