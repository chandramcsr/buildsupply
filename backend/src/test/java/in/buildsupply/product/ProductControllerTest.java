package in.buildsupply.product;

import in.buildsupply.supplier.Supplier;
import in.buildsupply.supplier.SupplierRepository;
import in.buildsupply.supplier.SupplierStatus;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductControllerTest {
    @Mock ProductRepository products;
    @Mock CategoryRepository categories;
    @Mock SupplierOfferRepository offers;
    @Mock SupplierRepository suppliers;
    @Mock Authentication authentication;

    private ProductController controller;
    private final UUID userId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        controller = new ProductController(products, categories, offers, suppliers);
        when(authentication.getName()).thenReturn(userId.toString());
    }

    @Test
    void unverifiedSupplierCannotUpdateOffers() {
        Supplier supplier = mock(Supplier.class);
        when(suppliers.findByUser_Id(userId)).thenReturn(Optional.of(supplier));
        when(supplier.getStatus()).thenReturn(SupplierStatus.PENDING);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
            () -> controller.updateOffer(UUID.randomUUID(),
                new ProductController.OfferUpdate(100, BigDecimal.ONE, BigDecimal.ONE, "bag", null, 2),
                authentication));

        assertEquals(403, error.getStatusCode().value());
        verifyNoInteractions(offers);
    }

    @Test
    void supplierCannotUpdateAnotherSuppliersOffer() {
        Supplier supplier = mock(Supplier.class);
        UUID supplierId = UUID.randomUUID();
        UUID offerId = UUID.randomUUID();
        when(suppliers.findByUser_Id(userId)).thenReturn(Optional.of(supplier));
        when(supplier.getStatus()).thenReturn(SupplierStatus.VERIFIED);
        when(supplier.getId()).thenReturn(supplierId);
        when(offers.findByIdAndSupplier_Id(offerId, supplierId)).thenReturn(Optional.empty());

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
            () -> controller.updateOffer(offerId,
                new ProductController.OfferUpdate(100, BigDecimal.ONE, BigDecimal.ONE, "bag", null, 2),
                authentication));

        assertEquals(404, error.getStatusCode().value());
        verify(offers, never()).save(any());
    }

    @Test
    void verifiedSupplierCanUpdateTheirOwnOffer() {
        Supplier supplier = mock(Supplier.class);
        SupplierOffer offer = mock(SupplierOffer.class);
        Product product = mock(Product.class);
        UUID supplierId = UUID.randomUUID();
        UUID offerId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        BigDecimal minimum = new BigDecimal("5.000");
        BigDecimal available = new BigDecimal("100.000");

        when(suppliers.findByUser_Id(userId)).thenReturn(Optional.of(supplier));
        when(supplier.getStatus()).thenReturn(SupplierStatus.VERIFIED);
        when(supplier.getId()).thenReturn(supplierId);
        when(offers.findByIdAndSupplier_Id(offerId, supplierId)).thenReturn(Optional.of(offer));
        when(offer.getId()).thenReturn(offerId);
        when(offer.getProduct()).thenReturn(product);
        when(product.getId()).thenReturn(productId);
        when(product.getName()).thenReturn("Cement 50 kg");
        when(product.getSlug()).thenReturn("cement-50-kg");
        when(offer.getUnitPricePaise()).thenReturn(42000L);
        when(offer.getMinimumOrderQty()).thenReturn(minimum);
        when(offer.getAvailableQty()).thenReturn(available);
        when(offer.getUnit()).thenReturn("bag");
        when(offer.getServicePincodes()).thenReturn("560001");
        when(offer.getLeadTimeDays()).thenReturn(2);
        when(offer.isActive()).thenReturn(true);

        ProductController.OfferUpdate input =
            new ProductController.OfferUpdate(42500, minimum, available, "bag", "560001", 3);

        ProductController.SupplierOfferView result = controller.updateOffer(offerId, input, authentication);

        verify(offer).updateDetails(42500, minimum, available, "bag", "560001", 3);
        assertEquals(offerId, result.id());
        assertEquals(productId, result.productId());
        assertTrue(result.active());
    }
}
