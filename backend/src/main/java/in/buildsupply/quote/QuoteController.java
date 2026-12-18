package in.buildsupply.quote;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class QuoteController {
    private final QuoteService service;
    public QuoteController(QuoteService service){this.service=service;}
    private UUID userId(Authentication auth){return UUID.fromString(auth.getName());}
    @PostMapping("/quotes") @ResponseStatus(HttpStatus.CREATED)
    public QuoteService.RequestView create(Authentication auth,@RequestBody QuoteService.CreateRequestInput input){return service.create(userId(auth),input);}
    @GetMapping("/quotes")
    public List<QuoteService.CustomerRequestView> mine(Authentication auth){return service.myRequests(userId(auth));}
    @PostMapping("/quotes/{requestId}/accept/{supplierQuoteId}")
    public QuoteService.CustomerRequestView accept(Authentication auth,@PathVariable UUID requestId,@PathVariable UUID supplierQuoteId){return service.accept(userId(auth),requestId,supplierQuoteId);}
    @GetMapping("/suppliers/quote-requests")
    public List<QuoteService.SupplierRequestView> open(Authentication auth){return service.openRequests(userId(auth));}
    @GetMapping("/suppliers/quotes")
    public List<QuoteService.SupplierQuoteView> supplierQuotes(Authentication auth){return service.mySupplierQuotes(userId(auth));}
    @PostMapping("/suppliers/quote-requests/{requestId}/quotes") @ResponseStatus(HttpStatus.CREATED)
    public QuoteService.SupplierQuoteView submit(Authentication auth,@PathVariable UUID requestId,@RequestBody QuoteService.SubmitSupplierQuoteInput input){return service.submit(userId(auth),requestId,input);}
}
