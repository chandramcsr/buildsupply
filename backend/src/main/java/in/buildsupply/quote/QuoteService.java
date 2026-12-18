package in.buildsupply.quote;

import in.buildsupply.auth.*;
import in.buildsupply.product.*;
import in.buildsupply.supplier.*;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class QuoteService {
    private final UserRepository users; private final ProductRepository products; private final QuoteRequestRepository requests;
    private final SupplierRepository suppliers; private final SupplierQuoteRepository supplierQuotes;
    public QuoteService(UserRepository users,ProductRepository products,QuoteRequestRepository requests,SupplierRepository suppliers,SupplierQuoteRepository supplierQuotes){
        this.users=users;this.products=products;this.requests=requests;this.suppliers=suppliers;this.supplierQuotes=supplierQuotes;
    }
    public record RequestItemInput(UUID productId,BigDecimal quantity,String unit,String notes){}
    public record CreateRequestInput(String deliveryCity,String deliveryState,String deliveryPincode,String deliveryNotes,String customerNotes,List<RequestItemInput> items){}
    public record SupplierQuoteItemInput(UUID requestItemId,long unitPricePaise,BigDecimal offeredQuantity,Integer leadTimeDays){}
    public record SubmitSupplierQuoteInput(String notes,Instant validUntil,List<SupplierQuoteItemInput> items){}
    public record ItemView(UUID id,UUID productId,String productName,BigDecimal quantity,String unit,String notes){}
    public record RequestView(UUID id,String status,String deliveryCity,String deliveryState,String deliveryPincode,String deliveryNotes,String customerNotes,Instant expiresAt,Instant createdAt,List<ItemView> items){}
    public record SupplierRequestView(UUID id,String status,String deliveryCity,String deliveryState,String deliveryPincode,Instant expiresAt,Instant createdAt,List<ItemView> items){}
    public record SupplierQuoteItemView(UUID requestItemId,String productName,long unitPricePaise,BigDecimal offeredQuantity,Integer leadTimeDays){}
    public record SupplierQuoteView(UUID id,UUID requestId,String supplierBusinessName,String status,String notes,Instant validUntil,Instant createdAt,List<SupplierQuoteItemView> items){}
    public record CustomerRequestView(RequestView request,List<SupplierQuoteView> responses){}
    private AppUser user(UUID id,Role role){
        AppUser u=users.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Account not found"));
        if(u.getRole()!=role)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"This account cannot perform this action");return u;
    }
    private String clean(String s,int max){if(s==null)return null;String v=s.trim();if(v.isEmpty())return null;if(v.length()>max)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"A text field exceeds its allowed length");return v;}
    private RequestView view(QuoteRequest q){
        return new RequestView(q.getId(),q.getStatus(),q.getDeliveryCity(),q.getDeliveryState(),q.getDeliveryPincode(),q.getDeliveryNotes(),q.getCustomerNotes(),q.getExpiresAt(),q.getCreatedAt(),
          q.getItems().stream().map(i->new ItemView(i.getId(),i.getProduct().getId(),i.getProduct().getName(),i.getRequestedQuantity(),i.getUnit(),i.getItemNotes())).toList());
    }
    private SupplierQuoteView view(SupplierQuote q){
        return new SupplierQuoteView(q.getId(),q.getQuoteRequest().getId(),q.getSupplier().getBusinessName(),q.getStatus(),q.getSupplierNotes(),q.getValidUntil(),q.getCreatedAt(),
          q.getItems().stream().map(i->new SupplierQuoteItemView(i.getRequestItem().getId(),i.getRequestItem().getProduct().getName(),i.getUnitPricePaise(),i.getOfferedQuantity(),i.getLeadTimeDays())).toList());
    }
    @Transactional
    public RequestView create(UUID userId,CreateRequestInput input){
        AppUser customer=user(userId,Role.CUSTOMER);
        if(input.items()==null||input.items().isEmpty()||input.items().size()>50)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Add between 1 and 50 products");
        QuoteRequest request=new QuoteRequest(customer,clean(input.deliveryCity(),100),clean(input.deliveryState(),100),clean(input.deliveryPincode(),10),clean(input.deliveryNotes(),1000),clean(input.customerNotes(),2000),Instant.now().plusSeconds(14L*24*3600));
        Set<UUID> seen=new HashSet<>();
        for(RequestItemInput item:input.items()){
            if(item.productId()==null||!seen.add(item.productId())||item.quantity()==null||item.quantity().compareTo(BigDecimal.ZERO)<=0||item.quantity().scale()>3||item.unit()==null||item.unit().isBlank()||item.unit().length()>30)
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Each item needs a unique product, positive quantity (up to 3 decimals) and unit");
            Product product=products.findById(item.productId()).filter(Product::isActive).orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"A requested product is unavailable"));
            request.addItem(new QuoteRequestItem(product,item.quantity(),item.unit().trim(),clean(item.notes(),500)));
        }
        return view(requests.save(request));
    }
    @Transactional
    public List<CustomerRequestView> myRequests(UUID userId){
        user(userId,Role.CUSTOMER);
        List<QuoteRequest> owned=requests.findAllByCustomer_IdOrderByCreatedAtDesc(userId);
        Map<UUID,List<SupplierQuoteView>> responseMap=new HashMap<>();
        if(!owned.isEmpty())for(SupplierQuote sq:supplierQuotes.findAllByQuoteRequest_IdIn(owned.stream().map(QuoteRequest::getId).toList()))
            responseMap.computeIfAbsent(sq.getQuoteRequest().getId(),k->new ArrayList<>()).add(view(sq));
        return owned.stream().map(q->new CustomerRequestView(view(q),responseMap.getOrDefault(q.getId(),List.of()))).toList();
    }
    @Transactional
    public List<SupplierRequestView> openRequests(UUID userId){
        user(userId,Role.SUPPLIER);
        Supplier supplier=suppliers.findByUser_Id(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"Supplier profile required"));
        if(supplier.getStatus()!=SupplierStatus.VERIFIED)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only verified suppliers can view quote requests");
        return requests.findOpenRequests().stream().map(q->new SupplierRequestView(q.getId(),q.getStatus(),q.getDeliveryCity(),q.getDeliveryState(),q.getDeliveryPincode(),q.getExpiresAt(),q.getCreatedAt(),q.getItems().stream().map(i->new ItemView(i.getId(),i.getProduct().getId(),i.getProduct().getName(),i.getRequestedQuantity(),i.getUnit(),null)).toList())).toList();
    }
    @Transactional
    public List<SupplierQuoteView> mySupplierQuotes(UUID userId){
        user(userId,Role.SUPPLIER);
        Supplier supplier=suppliers.findByUser_Id(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"Supplier profile required"));
        if(supplier.getStatus()!=SupplierStatus.VERIFIED)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only verified suppliers can manage quote responses");
        return supplierQuotes.findAllBySupplier_IdOrderByCreatedAtDesc(supplier.getId()).stream().map(this::view).toList();
    }
    @Transactional
    public SupplierQuoteView submit(UUID userId,UUID requestId,SubmitSupplierQuoteInput input){
        user(userId,Role.SUPPLIER);
        Supplier supplier=suppliers.findByUser_Id(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"Supplier profile required"));
        if(supplier.getStatus()!=SupplierStatus.VERIFIED)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only verified suppliers can respond");
        QuoteRequest request=requests.findDetailedByIdForUpdate(requestId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Quote request not found"));
        if((!"OPEN".equals(request.getStatus())&& !"QUOTED".equals(request.getStatus()))||request.getExpiresAt()!=null&&request.getExpiresAt().isBefore(Instant.now()))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"This quote request is no longer open");
        if(supplierQuotes.existsByQuoteRequest_IdAndSupplier_Id(requestId,supplier.getId()))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Your business has already responded to this request");
        if(input.items()==null||input.items().isEmpty()||input.items().size()>50)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Add at least one priced item");
        Map<UUID,QuoteRequestItem> allowed=new HashMap<>();request.getItems().forEach(i->allowed.put(i.getId(),i));
        Set<UUID> seen=new HashSet<>();
        if(input.validUntil()!=null&&!input.validUntil().isAfter(Instant.now()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Quote validity must be in the future");
        SupplierQuote response=new SupplierQuote(request,supplier,clean(input.notes(),2000),input.validUntil());
        for(SupplierQuoteItemInput item:input.items()){
            QuoteRequestItem requestItem=allowed.get(item.requestItemId());
            if(requestItem==null||!seen.add(item.requestItemId())||item.unitPricePaise()<0||item.offeredQuantity()==null||item.offeredQuantity().compareTo(BigDecimal.ZERO)<=0||item.offeredQuantity().scale()>3||item.leadTimeDays()!=null&&item.leadTimeDays()<0)
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Each response item must reference a requested item with valid price, quantity and lead time");
            response.addItem(new SupplierQuoteItem(requestItem,item.unitPricePaise(),item.offeredQuantity(),item.leadTimeDays()));
        }
        SupplierQuote saved=supplierQuotes.save(response);
        request.setStatus("QUOTED");
        return view(saved);
    }
    @Transactional
    public CustomerRequestView accept(UUID userId,UUID requestId,UUID supplierQuoteId){
        user(userId,Role.CUSTOMER);
        QuoteRequest request=requests.findDetailedByIdForUpdate(requestId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Quote request not found"));
        if(!request.getCustomer().getId().equals(userId))throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Quote request not found");
        if(!"OPEN".equals(request.getStatus())&&!"QUOTED".equals(request.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"This request cannot be accepted");
        SupplierQuote chosen=supplierQuotes.findDetailedById(supplierQuoteId).filter(s->s.getQuoteRequest().getId().equals(requestId))
          .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Supplier response not found"));
        if(!"SUBMITTED".equals(chosen.getStatus())||chosen.getValidUntil()!=null&&!chosen.getValidUntil().isAfter(Instant.now()))throw new ResponseStatusException(HttpStatus.CONFLICT,"This supplier response is no longer available");
        chosen.setStatus("ACCEPTED");request.setStatus("ACCEPTED");
        for(SupplierQuote other:supplierQuotes.findAllByQuoteRequest_IdIn(List.of(requestId)))if(!other.getId().equals(chosen.getId())&&"SUBMITTED".equals(other.getStatus()))other.setStatus("REJECTED");
        List<SupplierQuoteView> responses=supplierQuotes.findAllByQuoteRequest_IdIn(List.of(requestId)).stream().map(this::view).toList();
        return new CustomerRequestView(view(request),responses);
    }
}
