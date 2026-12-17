package in.buildsupply.quote;
import in.buildsupply.common.BaseEntity; import jakarta.persistence.*; import java.math.BigDecimal;
@Entity @Table(name="supplier_quote_items",uniqueConstraints=@UniqueConstraint(name="uq_supplier_quote_item",columnNames={"supplier_quote_id","quote_request_item_id"}))
public class SupplierQuoteItem extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="supplier_quote_id",nullable=false) private SupplierQuote supplierQuote;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="quote_request_item_id",nullable=false) private QuoteRequestItem requestItem;
 @Column(name="unit_price_paise",nullable=false) private long unitPricePaise; @Column(name="offered_quantity",nullable=false,precision=14,scale=3) private BigDecimal offeredQuantity; @Column(name="lead_time_days") private Integer leadTimeDays;
 protected SupplierQuoteItem(){} public SupplierQuoteItem(QuoteRequestItem i,long p,BigDecimal q,Integer l){requestItem=i;unitPricePaise=p;offeredQuantity=q;leadTimeDays=l;}
 void setSupplierQuote(SupplierQuote q){supplierQuote=q;} public QuoteRequestItem getRequestItem(){return requestItem;} public long getUnitPricePaise(){return unitPricePaise;} public BigDecimal getOfferedQuantity(){return offeredQuantity;} public Integer getLeadTimeDays(){return leadTimeDays;}
}