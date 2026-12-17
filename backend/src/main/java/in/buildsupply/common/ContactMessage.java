package in.buildsupply.common;
import jakarta.persistence.*;
@Entity @Table(name="contact_messages")
public class ContactMessage extends BaseEntity {
 @Column(nullable=false,length=160) private String name; @Column(nullable=false,length=320) private String email; @Column(length=20) private String phone; @Column(length=180) private String subject; @Column(nullable=false,length=5000) private String message;
 protected ContactMessage(){} public ContactMessage(String name,String email,String phone,String subject,String message){this.name=name;this.email=email;this.phone=phone;this.subject=subject;this.message=message;}
}
