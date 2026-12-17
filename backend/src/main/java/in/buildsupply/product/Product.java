package in.buildsupply.product;
import in.buildsupply.common.BaseEntity; import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
@Entity @Table(name="products",indexes={@Index(name="idx_products_category",columnList="category_id"),@Index(name="idx_products_active",columnList="active")})
public class Product extends BaseEntity {
 @Column(nullable=false,length=200) private String name; @Column(nullable=false,unique=true,length=220) private String slug; @Column(length=100) private String brand;
 @Column(length=2000) private String description; @JdbcTypeCode(SqlTypes.JSON) @Column(name="specification_json",columnDefinition="jsonb") private String specificationJson;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="category_id",nullable=false) private Category category;
 @Column(name="base_unit",nullable=false,length=30) private String baseUnit; @Column(name="hsn_code",length=20) private String hsnCode; @Column(nullable=false) private boolean active=true;
 protected Product(){} public Product(String name,String slug,String brand,String description,String specificationJson,Category category,String baseUnit,String hsnCode){this.name=name;this.slug=slug;this.brand=brand;this.description=description;this.specificationJson=specificationJson;this.category=category;this.baseUnit=baseUnit;this.hsnCode=hsnCode;}
 public String getName(){return name;} public String getSlug(){return slug;} public String getBrand(){return brand;} public String getDescription(){return description;} public Category getCategory(){return category;} public String getBaseUnit(){return baseUnit;} public String getHsnCode(){return hsnCode;} public boolean isActive(){return active;}
}
