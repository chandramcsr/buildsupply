package in.buildsupply.product;

import in.buildsupply.auth.UserRepository; import in.buildsupply.supplier.Supplier; import in.buildsupply.supplier.SupplierRepository; import in.buildsupply.supplier.SupplierStatus;
import jakarta.validation.Valid; import jakarta.validation.constraints.*; import java.math.BigDecimal; import java.util.*;
import org.springframework.http.HttpStatus; import org.springframework.transaction.annotation.Transactional; import org.springframework.security.core.Authentication; import org.springframework.web.bind.annotation.*; import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api/v1")
public class ProductController {
 private final ProductRepository products; private final CategoryRepository categories; private final SupplierOfferRepository offers; private final SupplierRepository suppliers;
 public ProductController(ProductRepository p,CategoryRepository c,SupplierOfferRepository o,SupplierRepository s){products=p;categories=c;offers=o;suppliers=s;}
 public record CategoryView(UUID id,String name,String slug,String description){}
 public record ProductView(UUID id,String name,String slug,String brand,String description,String category,String unit,String hsnCode,List<OfferView> offers){}
 public record OfferView(UUID id,String supplier,String city,String state,long unitPricePaise,BigDecimal minimumOrderQty,BigDecimal availableQty,String unit,String servicePincodes,Integer leadTimeDays){}
 public record ProductCreate(@NotBlank @Size(max=200) String name,@NotBlank @Size(max=220) String slug,@Size(max=100) String brand,@Size(max=2000) String description,@NotNull UUID categoryId,@NotBlank @Size(max=30) String baseUnit,@Size(max=20) String hsnCode,String specificationJson){}
 public record OfferCreate(@NotNull UUID productId,@PositiveOrZero long unitPricePaise,@NotNull @DecimalMin("0.001") BigDecimal minimumOrderQty,@NotNull @DecimalMin("0.000") BigDecimal availableQty,@NotBlank String unit,String servicePincodes,@Min(0) Integer leadTimeDays){}
 @GetMapping("/categories") @Transactional(readOnly=true) public List<CategoryView> categories(){return categories.findAllByActiveTrueOrderByNameAsc().stream().map(c->new CategoryView(c.getId(),c.getName(),c.getSlug(),c.getDescription())).toList();}
 @GetMapping("/products") @Transactional(readOnly=true) public List<ProductView> products(){return products.findAllByActiveTrueOrderByNameAsc().stream().map(this::view).toList();}
 @GetMapping("/products/{slug}") @Transactional(readOnly=true) public ProductView product(@PathVariable String slug){return products.findBySlugAndActiveTrue(slug).map(this::view).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));}
 @PostMapping("/admin/products") @ResponseStatus(HttpStatus.CREATED) @Transactional public ProductView createProduct(@Valid @RequestBody ProductCreate r){
  if(products.existsBySlug(r.slug())) throw new ResponseStatusException(HttpStatus.CONFLICT,"Product slug already exists");
  Category cat=categories.findById(r.categoryId()).orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Unknown category"));
  Product p=products.save(new Product(r.name(),r.slug(),r.brand(),r.description(),r.specificationJson(),cat,r.baseUnit(),r.hsnCode())); return view(p);
 }
 public record SupplierOfferView(UUID id,UUID productId,String productName,String productSlug,long unitPricePaise,BigDecimal minimumOrderQty,BigDecimal availableQty,String unit,String servicePincodes,Integer leadTimeDays,boolean active){}
 @GetMapping("/suppliers/offers") @Transactional(readOnly=true) public List<SupplierOfferView> supplierOffers(Authentication a){
  Supplier supplier=suppliers.findByUser_Id(UUID.fromString(a.getName())).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Supplier profile not found"));
  return offers.findAllBySupplierId(supplier.getId()).stream().map(o->new SupplierOfferView(o.getId(),o.getProduct().getId(),o.getProduct().getName(),o.getProduct().getSlug(),o.getUnitPricePaise(),o.getMinimumOrderQty(),o.getAvailableQty(),o.getUnit(),o.getServicePincodes(),o.getLeadTimeDays(),o.isActive())).toList();
 }
 @PostMapping("/suppliers/offers") @ResponseStatus(HttpStatus.CREATED) @Transactional public OfferView createOffer(@Valid @RequestBody OfferCreate r,Authentication a){
  Supplier supplier=suppliers.findByUser_Id(UUID.fromString(a.getName())).orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Complete supplier registration first"));
  if(supplier.getStatus()!=SupplierStatus.VERIFIED) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Supplier account must be verified before publishing offers");
  Product p=products.findById(r.productId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));
  SupplierOffer o=offers.save(new SupplierOffer(p,supplier,r.unitPricePaise(),r.minimumOrderQty(),r.availableQty(),r.unit(),r.servicePincodes(),r.leadTimeDays())); return offerView(o);
 }
 private ProductView view(Product p){List<OfferView> list=offers.findAllByProductIdAndActiveTrue(p.getId()).stream().map(this::offerView).toList();return new ProductView(p.getId(),p.getName(),p.getSlug(),p.getBrand(),p.getDescription(),p.getCategory().getName(),p.getBaseUnit(),p.getHsnCode(),list);}
 private OfferView offerView(SupplierOffer o){return new OfferView(o.getId(),o.getSupplier().getBusinessName(),o.getSupplier().getCity(),o.getSupplier().getState(),o.getUnitPricePaise(),o.getMinimumOrderQty(),o.getAvailableQty(),o.getUnit(),o.getServicePincodes(),o.getLeadTimeDays());}
}
