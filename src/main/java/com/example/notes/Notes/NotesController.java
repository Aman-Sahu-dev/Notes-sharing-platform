package com.example.notes.Notes;
import com.example.notes.Notes.NotesService;
import com.example.notes.Notes.dto.NotesRequest;
import com.example.notes.Notes.dto.NotesResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notes")
@RequiredArgsConstructor
public class NotesController {
    private final NotesService notesService;
    @PostMapping
    public ResponseEntity<NotesResponse> addNotes(@RequestBody NotesRequest request){
        return ResponseEntity.status(201).body(notesService.addNotes(request));
    }
    @PutMapping("/{id}")
    public ResponseEntity<NotesResponse> updateNotes(@RequestBody NotesRequest request,@PathVariable long id){
        return ResponseEntity.ok(notesService.updateNotes(id, request));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteNotes(@PathVariable long id){
        return  ResponseEntity.ok(notesService.deleteNotes(id));
    }
    @GetMapping("/{id}")
    public NotesResponse getNote(@PathVariable long id){
        return notesService.getNote(id);
    }
    @GetMapping("")
    public List<NotesResponse> getAllNotes(){
        return notesService.getAllNotes();
    }
}
