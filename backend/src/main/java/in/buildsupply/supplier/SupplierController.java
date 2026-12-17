package in.buildsupply.supplier;

import jakarta.validation.Valid; import jakarta.validation.constraints.NotBlank; import jakarta.validation.constraints.Pattern; import jakarta.validation.constraints.Size;
import java.util.UUID; import org.springframework.http.HttpStatus; import org.springframework.security.core.Authentication; import org.springframework.web.bind.annotation.*; import org.springframework.web.server.ResponseStatusException;
import in.buildsupply.auth.UserRepository;
@RestController @RequestMapping("/api/v1/suppliers")
public class SupplierController {
 private final SupplierRepository suppliers; private final UserRepository users;
 public SupplierController(SupplierRepository suppliers,UserRepository users){this.suppliers=suppliers;this.users=users;}
 public record SupplierRegistration(@NotBlank @Size(max=200) String businessName,@Pattern(regexp="^$|^[0-9A-Z]{15}$",message="GSTIN must contain 15 uppercase alphanumeric characters") String gstin,@Size(max=20) String phone,@NotBlank String city,@NotBlank String state){}
 public record SupplierView(UUID id,String businessName,String gstin,String phone,String city,String state,String status){}
 @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED) public SupplierView register(@Valid @RequestBody SupplierRegistration r,Authentication a){
  UUID userId=UUID.fromString(a.getName()); var user=users.findById(userId).orElseThrow(); if(suppliers.findByUser_Id(userId).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Supplier profile already exists");
  Supplier s=suppliers.save(new Supplier(user,r.businessName(),blankToNull(r.gstin()),r.phone(),r.city(),r.state())); return view(s);
 }
 @GetMapping("/me") public SupplierView me(Authentication a){return suppliers.findByUser_Id(UUID.fromString(a.getName())).map(this::view).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Supplier profile not found"));}
 private String blankToNull(String v){return v==null||v.isBlank()?null:v;}
 private SupplierView view(Supplier s){return new SupplierView(s.getId(),s.getBusinessName(),s.getGstin(),s.getPhone(),s.getCity(),s.getState(),s.getStatus().name());}
}
