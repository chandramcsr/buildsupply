package in.buildsupply.quote;
import java.util.*; import jakarta.persistence.LockModeType; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param;
public interface QuoteRequestRepository extends JpaRepository<QuoteRequest,UUID> {
 @EntityGraph(attributePaths={"items","items.product"}) List<QuoteRequest> findAllByCustomer_IdOrderByCreatedAtDesc(UUID customerId);
 @EntityGraph(attributePaths={"items","items.product"}) @Query("select distinct q from QuoteRequest q where q.status in ('OPEN','QUOTED') and (q.expiresAt is null or q.expiresAt > CURRENT_TIMESTAMP) order by q.createdAt desc") List<QuoteRequest> findOpenRequests();
 @EntityGraph(attributePaths={"items","items.product"}) @Query("select q from QuoteRequest q where q.id=:id") Optional<QuoteRequest> findDetailedById(@Param("id") UUID id);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @EntityGraph(attributePaths={"items","items.product"}) @Query("select q from QuoteRequest q where q.id=:id") Optional<QuoteRequest> findDetailedByIdForUpdate(@Param("id") UUID id);
}