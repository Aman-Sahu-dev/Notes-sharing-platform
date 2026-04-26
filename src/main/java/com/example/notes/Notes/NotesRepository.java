package com.example.notes.Notes;
import com.example.notes.Model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
public interface NotesRepository extends JpaRepository<Note,Long>{
  List<Note>findByUser(User user);
   List<Note>findByTitleContaining(String keyword);
List<Note> findByUserAndTitleContaining(User user, String keyword);
}
