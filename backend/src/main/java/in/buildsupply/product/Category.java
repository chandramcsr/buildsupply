package in.buildsupply.product;
import in.buildsupply.common.BaseEntity; import jakarta.persistence.*;
@Entity @Table(name="categories")
public class Category extends BaseEntity {
 @Column(nullable=false,unique=true,length=100) private String name; @Column(nullable=false,unique=true,length=120) private String slug; @Column(length=500) private String description; @Column(nullable=false) private boolean active=true;
 protected Category(){} public Category(String name,String slug,String description){this.name=name;this.slug=slug;this.description=description;} public String getName(){return name;} public String getSlug(){return slug;} public String getDescription(){return description;} public boolean isActive(){return active;}
}
