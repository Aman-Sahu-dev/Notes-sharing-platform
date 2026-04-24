package com.example.notes.Notes;
import com.example.notes.Auth.dto.AuthResponse;
import com.example.notes.Notes.dto.NotesRequest;
import com.example.notes.Notes.dto.NotesResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
@Service
@RequiredArgsConstructor
public class NotesService {
private NotesRepository notesRepository;

public NotesResponse addNotes(NotesRequest request){
    Note notes = Note.builder()
            .user(currentUser)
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
    

}

}
