package in.buildsupply.quote;
import in.buildsupply.auth.AppUser; import in.buildsupply.common.BaseEntity; import jakarta.persistence.*; import java.time.Instant; import java.util.*;
@Entity @Table(name="quote_requests")
public class QuoteRequest extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="customer_id",nullable=false) private AppUser customer;
 @Column(nullable=false,length=24) private String status="OPEN";
 @Column(name="delivery_city",length=100) private String deliveryCity; @Column(name="delivery_state",length=100) private String deliveryState;
 @Column(name="delivery_pincode",length=10) private String deliveryPincode; @Column(name="delivery_notes",length=1000) private String deliveryNotes;
 @Column(name="customer_notes",length=2000) private String customerNotes; @Column(name="expires_at") private Instant expiresAt;
 @OneToMany(mappedBy="quoteRequest",cascade=CascadeType.ALL,orphanRemoval=true) private List<QuoteRequestItem> items=new ArrayList<>();
 protected QuoteRequest(){} public QuoteRequest(AppUser customer,String city,String state,String pin,String deliveryNotes,String notes,Instant expires){this.customer=customer;this.deliveryCity=city;this.deliveryState=state;this.deliveryPincode=pin;this.deliveryNotes=deliveryNotes;this.customerNotes=notes;this.expiresAt=expires;}
 public void addItem(QuoteRequestItem item){items.add(item);item.setQuoteRequest(this);}
 public AppUser getCustomer(){return customer;} public String getStatus(){return status;} public void setStatus(String s){status=s;}
 public String getDeliveryCity(){return deliveryCity;} public String getDeliveryState(){return deliveryState;} public String getDeliveryPincode(){return deliveryPincode;} public String getDeliveryNotes(){return deliveryNotes;} public String getCustomerNotes(){return customerNotes;} public Instant getExpiresAt(){return expiresAt;} public List<QuoteRequestItem> getItems(){return items;}
}