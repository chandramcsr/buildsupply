package in.buildsupply.product; import java.util.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface ProductRepository extends JpaRepository<Product,UUID>{Optional<Product> findBySlugAndActiveTrue(String slug); List<Product> findAllByActiveTrueOrderByNameAsc(); boolean existsBySlug(String slug);}
