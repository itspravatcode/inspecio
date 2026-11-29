package com.inspecio.seed;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

import com.inspecio.inspection.CheckType;
import com.inspecio.inspection.Condition;
import com.inspecio.inspection.InspectionItem;
import com.inspecio.inspection.InspectionItemRepository;
import com.inspecio.job.Job;
import com.inspecio.job.JobRepository;
import com.inspecio.job.PackageType;
import com.inspecio.notification.Notification;
import com.inspecio.notification.NotificationRepository;
import com.inspecio.notification.NotificationType;
import com.inspecio.review.Review;
import com.inspecio.review.ReviewRepository;
import com.inspecio.payment.Payment;
import com.inspecio.payment.PaymentGateway;
import com.inspecio.payment.PaymentMethod;
import com.inspecio.payment.PaymentStatus;
import com.inspecio.user.Role;
import com.inspecio.user.User;
import com.inspecio.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Populates an empty database with demo accounts and jobs in every lifecycle state. */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DemoDataSeeder implements ApplicationRunner {

    public static final String DEMO_PASSWORD = "Password123!";

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final UserRepository users;
    private final JobRepository jobs;
    private final InspectionItemRepository items;
    private final PasswordEncoder passwordEncoder;
    private final PaymentGateway paymentGateway;
    private final ReviewRepository reviews;
    private final NotificationRepository notifications;

    public DemoDataSeeder(UserRepository users, JobRepository jobs, InspectionItemRepository items,
            PasswordEncoder passwordEncoder, PaymentGateway paymentGateway, ReviewRepository reviews,
            NotificationRepository notifications) {
        this.users = users;
        this.jobs = jobs;
        this.items = items;
        this.passwordEncoder = passwordEncoder;
        this.paymentGateway = paymentGateway;
        this.reviews = reviews;
        this.notifications = notifications;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String hash = passwordEncoder.encode(DEMO_PASSWORD);
        if (users.count() > 0) {
            // Databases seeded before the admin role existed still get a demo admin.
            if (users.countByRole(Role.ADMIN) == 0) {
                verified(new User("Priya Admin", "admin@inspecio.dev", hash, "+91 90000 00001",
                        "Inspecio HQ, Bengaluru", Role.ADMIN));
                log.info("Added demo admin account admin@inspecio.dev");
            }
            return;
        }
        User admin = verified(new User("Priya Admin", "admin@inspecio.dev", hash, "+91 90000 00001",
                "Inspecio HQ, Bengaluru", Role.ADMIN));
        User michael = verified(new User("Michael Anderson", "client@inspecio.dev", hash, "+91 98765 43210",
                "101 Lake View Rd, Bengaluru", Role.CLIENT));
        User sophia = verified(new User("Sophia Martinez", "sophia@inspecio.dev", hash, "+91 91234 56780",
                "22 MG Road, Pune", Role.CLIENT));
        User alice = inspector("Alice Johnson", "inspector@inspecio.dev", hash, "+91 99887 76655",
                "12 Residency Rd, Bengaluru", true);
        // Awaiting admin approval, to demonstrate the verification flow.
        inspector("Rahul Verma", "rahul@inspecio.dev", hash, "+91 90000 11122", "8 Park Street, Kolkata", false);

        Job listed = job(michael, PackageType.BASIC, "Flat 4B, Palm Grove Apartments, Indiranagar, Bengaluru",
                "Tenant moves in on the 1st. Keys with the security desk.", List.of(), 2);
        listed.proposeVisit(CheckType.INITIAL, at(5, 10), Role.CLIENT, "Morning works best for the tenant.");
        job(sophia, PackageType.PREMIUM, "Villa 17, Green Meadows, Baner, Pune", null,
                List.of("Master bathroom", "Kitchen", "Balcony", "Garden"), 1);

        Job accepted = job(michael, PackageType.STANDARD, "House 9, Sector 4, HSR Layout, Bengaluru",
                "Please check the water heater carefully.", List.of(), 5);
        accepted.accept(alice);
        accepted.proposeVisit(CheckType.INITIAL, at(2, 11), Role.INSPECTOR, null);
        accepted.confirmVisit(CheckType.INITIAL, Role.CLIENT);
        accepted.proposeVisit(CheckType.FINAL, at(200, 11), Role.CLIENT, "End of the 6-month lease.");

        Job completed = job(michael, PackageType.STANDARD, "Flat 12A, Lakeshore Towers, Whitefield, Bengaluru",
                null, List.of(), 60);
        completed.accept(alice);
        InspectionItem walls = item(completed, CheckType.INITIAL, null, "Living room walls", Condition.GOOD,
                "Freshly painted, no marks.", null);
        InspectionItem tap = item(completed, CheckType.INITIAL, null, "Kitchen tap", Condition.FAIR,
                "Slow drip when closed.", "Advise landlord to replace washer");
        InspectionItem window = item(completed, CheckType.INITIAL, null, "Bedroom window", Condition.POOR,
                "Latch broken, does not lock.", "Safety concern");
        completed.completeInitialCheck();
        item(completed, CheckType.FINAL, walls, walls.getItemName(), Condition.FAIR,
                "Scuff marks near the sofa area.", "Minor touch-up needed");
        item(completed, CheckType.FINAL, tap, tap.getItemName(), Condition.FAIR, "Still drips slightly.", null);
        item(completed, CheckType.FINAL, window, window.getItemName(), Condition.GOOD,
                "Latch replaced, locks correctly.", null);
        item(completed, CheckType.FINAL, null, "Bathroom mirror", Condition.POOR, "Cracked in the lower corner.",
                "Not present at move-in");
        completed.completeFinalCheck();
        reviews.save(new Review(completed, 4, "Thorough and on time. The photos made the deposit discussion easy."));
        alice.addRating(4);

        note(michael, NotificationType.REPORT_READY, "Your comparison report is ready",
                "The move-out check for " + completed.getAddress() + " is complete.", completed.getId(), true);
        note(michael, NotificationType.VISIT_CONFIRMED, "Move-in visit confirmed",
                "Alice Johnson confirmed the move-in visit at " + accepted.getAddress() + ".", accepted.getId(), false);
        note(alice, NotificationType.REVIEW_RECEIVED, "You received a 4-star review",
                "Michael rated your inspection at " + completed.getAddress() + " 4/5.", completed.getId(), false);
        note(admin, NotificationType.ACCOUNT_VERIFIED, "1 inspector awaiting approval",
                "Rahul Verma registered as an inspector. Review the account in Admin > Users.", null, false);

        log.info("Seeded demo data. Log in as client@, inspector@ or admin@inspecio.dev with password {}",
                DEMO_PASSWORD);
    }

    private User verified(User user) {
        user.setEmailVerified(true);
        return users.save(user);
    }

    private User inspector(String name, String email, String hash, String phone, String address, boolean approved) {
        User user = new User(name, email, hash, phone, address, Role.INSPECTOR);
        user.setInspectorVerified(approved);
        verified(user);
        user.setEmployeeNo("INS-%05d".formatted(user.getId()));
        return user;
    }

    /** A time {@code days} from now at the given hour (UTC), for seeded visits. */
    private static Instant at(int days, int hour) {
        return Instant.now().truncatedTo(ChronoUnit.DAYS).plus(days, ChronoUnit.DAYS).plus(hour - 5, ChronoUnit.HOURS)
                .minus(30, ChronoUnit.MINUTES);
    }

    private void note(User user, NotificationType type, String title, String message, Long jobId, boolean read) {
        Notification n = new Notification();
        n.setUser(user);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setJobId(jobId);
        n.setCreatedAt(Instant.now().minus(read ? 3 : 1, ChronoUnit.HOURS));
        n.setReadAt(read ? Instant.now() : null);
        notifications.save(n);
    }

    private Job job(User client, PackageType type, String address, String notes, List<String> places, int daysAgo) {
        Job job = new Job(client, type, address, "https://maps.google.com/?q=" + address.replace(' ', '+'), notes,
                places);
        job.setPostedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        Payment payment = new Payment();
        payment.setJob(job);
        payment.setAmount(job.getPrice());
        payment.setMethod(PaymentMethod.UPI);
        payment.setStatus(PaymentStatus.PAID);
        payment.setReference(paymentGateway.charge(job.getPrice(), PaymentMethod.UPI));
        payment.setPaidAt(job.getPostedAt());
        job.setPayment(payment);
        return jobs.save(job);
    }

    private InspectionItem item(Job job, CheckType type, InspectionItem initial, String name, Condition condition,
            String description, String remark) {
        InspectionItem item = new InspectionItem();
        item.setJob(job);
        item.setCheckType(type);
        item.setInitialItem(initial);
        item.setItemName(name);
        item.setCondition(condition);
        item.setDescription(description);
        item.setRemark(remark);
        return items.save(item);
    }
}
