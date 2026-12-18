package in.buildsupply.auth;

import jakarta.validation.Valid; import jakarta.validation.constraints.Email; import jakarta.validation.constraints.NotBlank; import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus; import org.springframework.security.core.Authentication; import java.util.UUID; import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.web.bind.annotation.*; import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api/v1/auth")
public class AuthController {
    private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt){this.users=users;this.encoder=encoder;this.jwt=jwt;}
    public record RegisterRequest(@Email @NotBlank String email, @NotBlank @Size(min=10,max=100) String password, @NotBlank @Size(max=160) String fullName, Role role){}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password){}
    public record AuthResponse(String accessToken, String tokenType, String email, String fullName, String role){}
    public record ProfileResponse(String email,String fullName,String role){}
    @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest r){
        if(users.existsByEmail(r.email().toLowerCase().trim())) throw new ResponseStatusException(HttpStatus.CONFLICT,"An account with this email already exists");
        Role role=r.role()==null?Role.CUSTOMER:r.role(); if(role==Role.ADMIN) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Admin accounts cannot be self-registered");
        AppUser u=users.save(new AppUser(r.email(),encoder.encode(r.password()),r.fullName().trim(),role)); return response(u);
    }
    @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginRequest r){
        AppUser u=users.findByEmail(r.email().toLowerCase().trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));
        if(!encoder.matches(r.password(),u.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"); return response(u);
    }
    @GetMapping("/me") public ProfileResponse me(Authentication authentication){
        AppUser user=users.findById(UUID.fromString(authentication.getName())).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Account not found"));
        return new ProfileResponse(user.getEmail(),user.getFullName(),user.getRole().name());
    }
    private AuthResponse response(AppUser u){return new AuthResponse(jwt.issue(u),"Bearer",u.getEmail(),u.getFullName(),u.getRole().name());}
}
