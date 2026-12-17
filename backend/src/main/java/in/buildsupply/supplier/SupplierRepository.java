package in.buildsupply.supplier;
import java.util.Optional; import java.util.UUID; import org.springframework.data.jpa.repository.JpaRepository;
public interface SupplierRepository extends JpaRepository<Supplier,UUID>{ Optional<Supplier> findByUser_Id(UUID userId); }
