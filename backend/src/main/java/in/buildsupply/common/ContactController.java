package in.buildsupply.common;
import jakarta.validation.Valid; import jakarta.validation.constraints.Email; import jakarta.validation.constraints.NotBlank; import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus; import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/v1/contact")
public class ContactController {
 private final ContactMessageRepository messages; public ContactController(ContactMessageRepository messages){this.messages=messages;}
 public record ContactRequest(@NotBlank @Size(max=160) String name,@NotBlank @Email @Size(max=320) String email,@Size(max=20) String phone,@Size(max=180) String subject,@NotBlank @Size(min=10,max=5000) String message){}
 @PostMapping @ResponseStatus(HttpStatus.CREATED) public java.util.Map<String,String> submit(@Valid @RequestBody ContactRequest r){messages.save(new ContactMessage(r.name().trim(),r.email().trim().toLowerCase(),r.phone(),r.subject(),r.message().trim()));return java.util.Map.of("success","true","message","Thanks. Your inquiry has been received.");}
}
