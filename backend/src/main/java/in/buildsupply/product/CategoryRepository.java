package in.buildsupply.product; import java.util.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface CategoryRepository extends JpaRepository<Category,UUID>{Optional<Category> findBySlugAndActiveTrue(String slug); List<Category> findAllByActiveTrueOrderByNameAsc();}
