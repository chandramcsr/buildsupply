package in.buildsupply.supplier;
import in.buildsupply.auth.AppUser; import in.buildsupply.common.BaseEntity; import jakarta.persistence.*;
@Entity @Table(name="suppliers")
public class Supplier extends BaseEntity {
 @OneToOne(optional=false,fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false,unique=true) private AppUser user;
 @Column(name="business_name",nullable=false,length=200) private String businessName; @Column(name="gstin",length=15,unique=true) private String gstin;
 @Column(name="phone",length=20) private String phone; @Column(name="city",nullable=false,length=100) private String city; @Column(name="state",nullable=false,length=100) private String state;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private SupplierStatus status=SupplierStatus.PENDING;
 protected Supplier(){} public Supplier(AppUser user,String businessName,String gstin,String phone,String city,String state){this.user=user;this.businessName=businessName;this.gstin=gstin;this.phone=phone;this.city=city;this.state=state;}
 public AppUser getUser(){return user;} public String getBusinessName(){return businessName;} public String getGstin(){return gstin;} public String getPhone(){return phone;} public String getCity(){return city;} public String getState(){return state;} public SupplierStatus getStatus(){return status;} public void setStatus(SupplierStatus status){this.status=status;}
}
