package com.example.notes.Notes;
import com.example.notes.Auth.AuthRepository;
import com.example.notes.Auth.dto.AuthResponse;
import com.example.notes.Model.User;
import com.example.notes.Notes.dto.NotesRequest;
import com.example.notes.Notes.dto.NotesResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotesService {
private final NotesRepository notesRepository;
private final AuthRepository authRepository;

public NotesResponse addNotes(NotesRequest request){
    String username = SecurityContextHolder.getContext().getAuthentication().getName();
    User user = authRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
    Note notes = Note.builder()
            .user(user)
            .title(request.getTitle())
            .content(request.getContent())
            .build();
    notesRepository.save(notes);
    return new NotesResponse(notes);
    }
    public String deleteNotes( long id ) {
    notesRepository.deleteById(id);
    return "deleted successfully";
    }
    public void deleteAll(){
    notesRepository.deleteAll();
}
    public NotesResponse updateNotes(long id,NotesRequest request){
        Note note = notesRepository.findById(id).orElseThrow(()-> new RuntimeException("notes doesnt found!"));
        note.setTitle(request.getTitle());
        note.setContent(request.getContent());
        notesRepository.save(note);
        return new NotesResponse(note);
        }
    public NotesResponse getNote(long id){
         Note note =  notesRepository.findById(id).orElseThrow(()-> new RuntimeException("notes doesnt found!"));
    return new NotesResponse(note);
    }
    public List<NotesResponse> getAllNotes(){
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = authRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return notesRepository.findByUser(user)
                .stream()
                .map(NotesResponse::new)
                .collect(Collectors.toList());

    }



}
