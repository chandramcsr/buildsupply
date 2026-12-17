package in.buildsupply.quote;
import in.buildsupply.common.BaseEntity; import in.buildsupply.product.Product; import jakarta.persistence.*; import java.math.BigDecimal;
@Entity @Table(name="quote_request_items")
public class QuoteRequestItem extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="quote_request_id",nullable=false) private QuoteRequest quoteRequest;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="product_id",nullable=false) private Product product;
 @Column(name="requested_quantity",nullable=false,precision=14,scale=3) private BigDecimal requestedQuantity; @Column(nullable=false,length=30) private String unit; @Column(name="item_notes",length=500) private String itemNotes;
 protected QuoteRequestItem(){} public QuoteRequestItem(Product p,BigDecimal q,String u,String n){product=p;requestedQuantity=q;unit=u;itemNotes=n;}
 void setQuoteRequest(QuoteRequest q){quoteRequest=q;} public QuoteRequest getQuoteRequest(){return quoteRequest;} public Product getProduct(){return product;} public BigDecimal getRequestedQuantity(){return requestedQuantity;} public String getUnit(){return unit;} public String getItemNotes(){return itemNotes;}
}