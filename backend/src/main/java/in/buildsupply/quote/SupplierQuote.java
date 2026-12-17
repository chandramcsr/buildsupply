package in.buildsupply.quote;
import in.buildsupply.common.BaseEntity; import in.buildsupply.supplier.Supplier; import jakarta.persistence.*; import java.time.Instant; import java.util.*;
@Entity @Table(name="supplier_quotes",uniqueConstraints=@UniqueConstraint(name="uq_supplier_quote_request_supplier",columnNames={"quote_request_id","supplier_id"}))
public class SupplierQuote extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="quote_request_id",nullable=false) private QuoteRequest quoteRequest;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="supplier_id",nullable=false) private Supplier supplier;
 @Column(nullable=false,length=24) private String status="SUBMITTED"; @Column(name="supplier_notes",length=2000) private String supplierNotes; @Column(name="valid_until") private Instant validUntil;
 @OneToMany(mappedBy="supplierQuote",cascade=CascadeType.ALL,orphanRemoval=true) private List<SupplierQuoteItem> items=new ArrayList<>();
 protected SupplierQuote(){} public SupplierQuote(QuoteRequest r,Supplier s,String n,Instant v){quoteRequest=r;supplier=s;supplierNotes=n;validUntil=v;}
 public void addItem(SupplierQuoteItem i){items.add(i);i.setSupplierQuote(this);} public QuoteRequest getQuoteRequest(){return quoteRequest;} public Supplier getSupplier(){return supplier;} public String getStatus(){return status;} public void setStatus(String s){status=s;} public String getSupplierNotes(){return supplierNotes;} public Instant getValidUntil(){return validUntil;} public List<SupplierQuoteItem> getItems(){return items;}
}