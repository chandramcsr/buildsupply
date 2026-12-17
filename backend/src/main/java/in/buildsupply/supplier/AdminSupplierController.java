package in.buildsupply.supplier;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api/v1/admin/suppliers")
public class AdminSupplierController {
 private final SupplierRepository suppliers;
 public AdminSupplierController(SupplierRepository suppliers){this.suppliers=suppliers;}
 public record StatusUpdate(@NotNull SupplierStatus status){}
 public record SupplierView(UUID id,String businessName,String gstin,String phone,String city,String state,String status){}
 @GetMapping public List<SupplierView> pending(){return suppliers.findAll().stream().filter(s->s.getStatus()==SupplierStatus.PENDING).map(this::view).toList();}
 @PatchMapping("/{id}/status") public SupplierView update(@PathVariable UUID id,@Valid @RequestBody StatusUpdate r){Supplier s=suppliers.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Supplier not found"));s.setStatus(r.status());return view(suppliers.save(s));}
 private SupplierView view(Supplier s){return new SupplierView(s.getId(),s.getBusinessName(),s.getGstin(),s.getPhone(),s.getCity(),s.getState(),s.getStatus().name());}
}
