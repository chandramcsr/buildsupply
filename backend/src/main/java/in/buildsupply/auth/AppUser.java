package in.buildsupply.auth;

import in.buildsupply.common.BaseEntity;
import jakarta.persistence.*;

@Entity @Table(name="app_users")
public class AppUser extends BaseEntity {
    @Column(nullable=false, unique=true, length=320) private String email;
    @Column(name="password_hash", nullable=false, length=100) private String passwordHash;
    @Column(name="full_name", nullable=false, length=160) private String fullName;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=20) private Role role;
    @Column(nullable=false) private boolean enabled = true;
    protected AppUser() {}
    public AppUser(String email, String passwordHash, String fullName, Role role) { this.email=email.toLowerCase().trim(); this.passwordHash=passwordHash; this.fullName=fullName; this.role=role; }
    public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;} public String getFullName(){return fullName;} public Role getRole(){return role;} public boolean isEnabled(){return enabled;}
}
