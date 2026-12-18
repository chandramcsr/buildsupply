package in.buildsupply.product; import java.util.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface SupplierOfferRepository extends JpaRepository<SupplierOffer,UUID>{
 List<SupplierOffer> findAllByProductIdAndActiveTrue(UUID productId);
 List<SupplierOffer> findAllBySupplierId(UUID supplierId);
 Optional<SupplierOffer> findByIdAndSupplier_Id(UUID id,UUID supplierId);
}
