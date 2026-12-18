package in.buildsupply.quote;
import java.util.*; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param;
public interface SupplierQuoteRepository extends JpaRepository<SupplierQuote,UUID> {
 boolean existsByQuoteRequest_IdAndSupplier_Id(UUID requestId,UUID supplierId);
 @EntityGraph(attributePaths={"items","items.requestItem","items.requestItem.product","supplier","quoteRequest"}) List<SupplierQuote> findAllByQuoteRequest_IdIn(Collection<UUID> requestIds);
 @EntityGraph(attributePaths={"items","items.requestItem","items.requestItem.product","supplier","quoteRequest"}) List<SupplierQuote> findAllBySupplier_IdOrderByCreatedAtDesc(UUID supplierId);
 @EntityGraph(attributePaths={"items","items.requestItem","items.requestItem.product","supplier","quoteRequest"}) @Query("select s from SupplierQuote s where s.id=:id") Optional<SupplierQuote> findDetailedById(@Param("id") UUID id);
}