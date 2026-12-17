package in.buildsupply.quote;

import in.buildsupply.auth.*;
import in.buildsupply.product.ProductRepository;
import in.buildsupply.supplier.SupplierRepository;
import in.buildsupply.supplier.Supplier;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuoteServiceTest {
    @Mock UserRepository users;
    @Mock ProductRepository products;
    @Mock QuoteRequestRepository requests;
    @Mock SupplierRepository suppliers;
    @Mock SupplierQuoteRepository supplierQuotes;
    private QuoteService service;
    private final UUID userId=UUID.randomUUID();

    @BeforeEach void setUp(){service=new QuoteService(users,products,requests,suppliers,supplierQuotes);}

    @Test void customerCannotReadSupplierInbox(){
        AppUser customer=mock(AppUser.class);
        when(users.findById(userId)).thenReturn(Optional.of(customer));
        when(customer.getRole()).thenReturn(Role.CUSTOMER);
        ResponseStatusException error=assertThrows(ResponseStatusException.class,()->service.openRequests(userId));
        assertEquals(403,error.getStatusCode().value());
        verifyNoInteractions(suppliers,requests);
    }

    @Test void supplierCannotReadAnotherCustomersQuoteHistory(){
        AppUser supplier=mock(AppUser.class);
        when(users.findById(userId)).thenReturn(Optional.of(supplier));
        when(supplier.getRole()).thenReturn(Role.SUPPLIER);
        ResponseStatusException error=assertThrows(ResponseStatusException.class,()->service.myRequests(userId));
        assertEquals(403,error.getStatusCode().value());
        verifyNoInteractions(requests,supplierQuotes);
    }

    @Test void unknownUserCannotCreateQuote(){
        when(users.findById(userId)).thenReturn(Optional.empty());
        ResponseStatusException error=assertThrows(ResponseStatusException.class,
            ()->service.create(userId,new QuoteService.CreateRequestInput(null,null,null,null,null,null,java.util.List.of())));
        assertEquals(401,error.getStatusCode().value());
        verifyNoInteractions(products,requests);
    }

    @Test void supplierCannotSubmitResponseAsUnverifiedCustomerRole(){
        AppUser customer=mock(AppUser.class);
        when(users.findById(userId)).thenReturn(Optional.of(customer));
        when(customer.getRole()).thenReturn(Role.CUSTOMER);
        ResponseStatusException error=assertThrows(ResponseStatusException.class,
            ()->service.submit(userId,UUID.randomUUID(),new QuoteService.SubmitSupplierQuoteInput(null,null,java.util.List.of())));
        assertEquals(403,error.getStatusCode().value());
        verifyNoInteractions(suppliers,requests,supplierQuotes);
    }
}
