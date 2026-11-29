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

    public DemoDataSeeder(UserRepository users, JobRepository jobs, InspectionItemRepository items,
            PasswordEncoder passwordEncoder, PaymentGateway paymentGateway) {
        this.users = users;
        this.jobs = jobs;
        this.items = items;
        this.passwordEncoder = passwordEncoder;
        this.paymentGateway = paymentGateway;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (users.count() > 0) {
            return;
        }
        String hash = passwordEncoder.encode(DEMO_PASSWORD);
        User michael = users.save(new User("Michael Anderson", "client@inspecio.dev", hash, "+91 98765 43210",
                "101 Lake View Rd, Bengaluru", Role.CLIENT));
        User sophia = users.save(new User("Sophia Martinez", "sophia@inspecio.dev", hash, "+91 91234 56780",
                "22 MG Road, Pune", Role.CLIENT));
        User alice = inspector("Alice Johnson", "inspector@inspecio.dev", hash, "+91 99887 76655",
                "12 Residency Rd, Bengaluru");
        inspector("Rahul Verma", "rahul@inspecio.dev", hash, "+91 90000 11122", "8 Park Street, Kolkata");

        job(michael, PackageType.BASIC, "Flat 4B, Palm Grove Apartments, Indiranagar, Bengaluru",
                "Tenant moves in on the 1st. Keys with the security desk.", List.of(), 2);
        job(sophia, PackageType.PREMIUM, "Villa 17, Green Meadows, Baner, Pune", null,
                List.of("Master bathroom", "Kitchen", "Balcony", "Garden"), 1);

        Job accepted = job(michael, PackageType.STANDARD, "House 9, Sector 4, HSR Layout, Bengaluru",
                "Please check the water heater carefully.", List.of(), 5);
        accepted.accept(alice);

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

        log.info("Seeded demo data. Log in as client@inspecio.dev or inspector@inspecio.dev with password {}",
                DEMO_PASSWORD);
    }

    private User inspector(String name, String email, String hash, String phone, String address) {
        User user = users.save(new User(name, email, hash, phone, address, Role.INSPECTOR));
        user.setEmployeeNo("INS-%05d".formatted(user.getId()));
        return user;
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
