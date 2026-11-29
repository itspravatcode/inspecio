package com.inspecio;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Queue;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.inspecio.notification.EmailMessage;
import com.inspecio.notification.EmailSender;
import com.inspecio.user.Role;
import com.inspecio.user.User;
import com.inspecio.user.UserRepository;
import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.Cookie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

/** Shared helpers for API integration tests: accounts, jobs, items and captured emails. */
public abstract class TestSupport {

    // Smallest valid PNG: 1x1 transparent pixel.
    static final byte[] PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==");

    static final String PASSWORD = "secret-pass";

    /** Captures outgoing email instead of logging it. */
    @TestConfiguration
    static class CapturingMail {

        static final Queue<EmailMessage> SENT = new ConcurrentLinkedQueue<>();

        @Bean
        @Primary
        EmailSender capturingEmailSender() {
            return SENT::add;
        }
    }

    /** A registered user: bearer header, refresh cookie, id and email. */
    record Account(String auth, Cookie refresh, long id, String email) {
    }

    @Autowired
    MockMvc mvc;

    @Autowired
    UserRepository users;

    @Autowired
    PasswordEncoder passwordEncoder;

    /** Registers via the API, then verifies the email through the link that was emailed. */
    Account verifiedClient() throws Exception {
        Account account = register(Role.CLIENT);
        verifyEmail(account.email());
        return account;
    }

    /** A verified inspector that an admin has approved. */
    Account approvedInspector(Account admin) throws Exception {
        Account account = register(Role.INSPECTOR);
        verifyEmail(account.email());
        mvc.perform(post("/api/admin/users/{id}/approve", account.id()).header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(status().isOk());
        return account;
    }

    Account admin() throws Exception {
        String email = "admin-" + UUID.randomUUID() + "@example.com";
        User admin = new User("Test Admin", email, passwordEncoder.encode(PASSWORD), "+91 90000 00000", "HQ", Role.ADMIN);
        admin.setEmailVerified(true);
        users.save(admin);
        return login(email);
    }

    Account register(Role role) throws Exception {
        String email = role.name().toLowerCase() + "-" + UUID.randomUUID() + "@example.com";
        String body = """
                {"fullName":"Test %s","email":"%s","password":"%s","phone":"+91 99999 00000",
                 "address":"1 Test Street","role":"%s"}""".formatted(role, email, PASSWORD, role);
        return account(mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andReturn(), email);
    }

    Account login(String email) throws Exception {
        return account(mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}"))
                .andExpect(status().isOk()).andReturn(), email);
    }

    void verifyEmail(String email) throws Exception {
        String token = tokenFromEmail(email, "verify-email");
        mvc.perform(post("/api/auth/verify-email").contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\":\"" + token + "\"}")).andExpect(status().isOk());
    }

    /** Waits for the async mailer and pulls the token out of the newest matching link. */
    static String tokenFromEmail(String email, String path) throws InterruptedException {
        Pattern pattern = Pattern.compile("/" + path + "\\?token=([A-Za-z0-9_-]+)");
        Instant deadline = Instant.now().plus(Duration.ofSeconds(5));
        while (Instant.now().isBefore(deadline)) {
            String found = null;
            for (EmailMessage message : CapturingMail.SENT) {
                Matcher matcher = pattern.matcher(message.body());
                if (message.to().equals(email) && matcher.find()) {
                    found = matcher.group(1);
                }
            }
            if (found != null) {
                return found;
            }
            Thread.sleep(50);
        }
        throw new AssertionError("No email with /" + path + " link sent to " + email);
    }

    long createJob(Account client, String type, String places) throws Exception {
        String body = """
                {"packageType":"%s","address":"7 Test Lane","places":%s,"paymentMethod":"UPI"}""".formatted(type, places);
        return id(mvc.perform(post("/api/jobs").header(HttpHeaders.AUTHORIZATION, client.auth())
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()));
    }

    ResultActions addItem(Account inspector, long jobId, String json) throws Exception {
        MockMultipartFile item = new MockMultipartFile("item", "", MediaType.APPLICATION_JSON_VALUE,
                json.getBytes(StandardCharsets.UTF_8));
        MockMultipartFile photo = new MockMultipartFile("photo", "photo.png", "image/png", PNG);
        return mvc.perform(multipart("/api/jobs/{id}/items", jobId).file(item).file(photo)
                .header(HttpHeaders.AUTHORIZATION, inspector.auth()));
    }

    ResultActions completeCheck(Account inspector, long jobId, String type) throws Exception {
        return mvc.perform(post("/api/jobs/{id}/checks/{type}/complete", jobId, type)
                .header(HttpHeaders.AUTHORIZATION, inspector.auth()));
    }

    /** Takes a job from posting to COMPLETED with one item. */
    long completedJob(Account client, Account inspector) throws Exception {
        long jobId = createJob(client, "BASIC", "[]");
        mvc.perform(post("/api/jobs/{id}/accept", jobId).header(HttpHeaders.AUTHORIZATION, inspector.auth()))
                .andExpect(status().isOk());
        long item = id(addItem(inspector, jobId,
                "{\"checkType\":\"INITIAL\",\"itemName\":\"Wall\",\"condition\":\"GOOD\",\"description\":\"ok\"}"));
        completeCheck(inspector, jobId, "INITIAL").andExpect(status().isOk());
        addItem(inspector, jobId, "{\"checkType\":\"FINAL\",\"initialItemId\":" + item
                + ",\"condition\":\"FAIR\",\"description\":\"scuffed\"}").andExpect(status().isCreated());
        completeCheck(inspector, jobId, "FINAL").andExpect(status().isOk());
        return jobId;
    }

    static long id(ResultActions result) throws Exception {
        Number id = JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
        return id.longValue();
    }

    private static Account account(MvcResult result, String email) throws Exception {
        String json = result.getResponse().getContentAsString();
        Number id = JsonPath.read(json, "$.user.id");
        return new Account("Bearer " + JsonPath.read(json, "$.token"), result.getResponse().getCookie("inspecio_refresh"),
                id.longValue(), email);
    }
}
