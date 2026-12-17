package in.buildsupply.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrap implements CommandLineRunner {
    private final UserRepository users; private final PasswordEncoder encoder;
    @Value("${app.bootstrap-admin.email:}") private String email;
    @Value("${app.bootstrap-admin.password:}") private String password;
    @Value("${app.bootstrap-admin.name:BuildSupply Administrator}") private String name;
    public AdminBootstrap(UserRepository users, PasswordEncoder encoder){this.users=users;this.encoder=encoder;}
    @Override public void run(String... args){
        if(email==null||email.isBlank()||password==null||password.length()<16) return;
        String normalized=email.toLowerCase().trim();
        if(!users.existsByEmail(normalized)) users.save(new AppUser(normalized,encoder.encode(password),name,Role.ADMIN));
    }
}
