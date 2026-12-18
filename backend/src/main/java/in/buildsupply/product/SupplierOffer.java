package in.buildsupply.product;
import in.buildsupply.common.BaseEntity; import in.buildsupply.supplier.Supplier; import jakarta.persistence.*; import java.math.BigDecimal;
@Entity @Table(name="supplier_offers",indexes={@Index(name="idx_offers_product",columnList="product_id"),@Index(name="idx_offers_supplier",columnList="supplier_id")})
public class SupplierOffer extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="product_id",nullable=false) private Product product;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="supplier_id",nullable=false) private Supplier supplier;
 @Column(name="unit_price_paise",nullable=false) private long unitPricePaise; @Column(name="minimum_order_qty",nullable=false,precision=12,scale=3) private BigDecimal minimumOrderQty;
 @Column(name="available_qty",nullable=false,precision=14,scale=3) private BigDecimal availableQty; @Column(name="unit",nullable=false,length=30) private String unit;
 @Column(name="service_pincodes",length=1000) private String servicePincodes; @Column(name="lead_time_days") private Integer leadTimeDays; @Column(nullable=false) private boolean active=true;
 protected SupplierOffer(){} public SupplierOffer(Product p,Supplier s,long price,BigDecimal moq,BigDecimal qty,String unit,String pincodes,Integer lead){this.product=p;this.supplier=s;updateDetails(price,moq,qty,unit,pincodes,lead);}
 public void updateDetails(long price,BigDecimal moq,BigDecimal qty,String unit,String pincodes,Integer lead){this.unitPricePaise=price;this.minimumOrderQty=moq;this.availableQty=qty;this.unit=unit;this.servicePincodes=pincodes;this.leadTimeDays=lead;}
 public void setActive(boolean active){this.active=active;}
 public Product getProduct(){return product;} public Supplier getSupplier(){return supplier;} public long getUnitPricePaise(){return unitPricePaise;} public BigDecimal getMinimumOrderQty(){return minimumOrderQty;} public BigDecimal getAvailableQty(){return availableQty;} public String getUnit(){return unit;} public String getServicePincodes(){return servicePincodes;} public Integer getLeadTimeDays(){return leadTimeDays;} public boolean isActive(){return active;}
}
