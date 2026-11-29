package com.inspecio;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import com.inspecio.user.Role;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestSupport.CapturingMail.class)
class EnhancementsIntegrationTest extends TestSupport {

    Account admin;
    Account client;
    Account inspector;

    @BeforeEach
    void setUp() throws Exception {
        admin = admin();
        client = verifiedClient();
        inspector = approvedInspector(admin);
    }

    @Test
    void visitsAreProposedAndConfirmedByTheOtherParty() throws Exception {
        Instant moveIn = Instant.now().plus(3, ChronoUnit.DAYS).truncatedTo(ChronoUnit.HOURS);
        long jobId = id(mvc.perform(post("/api/jobs").header(HttpHeaders.AUTHORIZATION, client.auth())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"packageType\":\"BASIC\",\"address\":\"9 Visit Rd\",\"paymentMethod\":\"UPI\","
                                + "\"preferredVisitAt\":\"" + moveIn + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.visits[0].status").value("PROPOSED"))
                .andExpect(jsonPath("$.visits[0].proposedBy").value("CLIENT")));

        // Nobody to confirm with until an inspector accepts.
        mvc.perform(post("/api/jobs/{id}/visits/INITIAL/confirm", jobId).header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(status().isConflict());

        mvc.perform(post("/api/jobs/{id}/accept", jobId).header(HttpHeaders.AUTHORIZATION, inspector.auth()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/notifications").header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(jsonPath("$.items[*].type", hasItem("JOB_ACCEPTED")))
                .andExpect(jsonPath("$.unreadCount").value(1));

        // The proposer cannot confirm their own proposal; the other party can.
        mvc.perform(post("/api/jobs/{id}/visits/INITIAL/confirm", jobId).header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(status().isConflict());
        mvc.perform(post("/api/jobs/{id}/visits/INITIAL/confirm", jobId).header(HttpHeaders.AUTHORIZATION, inspector.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visits[0].status").value("CONFIRMED"));

        // Move-out must come after move-in, and must be in the future.
        String before = Instant.now().plus(1, ChronoUnit.DAYS).toString();
        mvc.perform(put("/api/jobs/{id}/visits/FINAL", jobId).header(HttpHeaders.AUTHORIZATION, inspector.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"scheduledAt\":\"" + before + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", containsString("after the move-in")));
        mvc.perform(put("/api/jobs/{id}/visits/FINAL", jobId).header(HttpHeaders.AUTHORIZATION, inspector.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"scheduledAt\":\"2020-01-01T10:00:00Z\"}"))
                .andExpect(status().isBadRequest());
        String later = moveIn.plus(180, ChronoUnit.DAYS).toString();
        mvc.perform(put("/api/jobs/{id}/visits/FINAL", jobId).header(HttpHeaders.AUTHORIZATION, inspector.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"scheduledAt\":\"" + later + "\",\"note\":\"Lease end\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visits[1].checkType").value("FINAL"))
                .andExpect(jsonPath("$.visits[1].proposedBy").value("INSPECTOR"));

        // Other users cannot schedule.
        Account stranger = verifiedClient();
        mvc.perform(put("/api/jobs/{id}/visits/FINAL", jobId).header(HttpHeaders.AUTHORIZATION, stranger.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"scheduledAt\":\"" + later + "\"}"))
                .andExpect(status().isNotFound());

        mvc.perform(post("/api/notifications/read-all").header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/notifications/unread-count").header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(jsonPath("$.unreadCount").value(0));
    }

    @Test
    void clientReviewsInspectorOnceAfterCompletion() throws Exception {
        long open = createJob(client, "BASIC", "[]");
        mvc.perform(post("/api/jobs/{id}/review", open).header(HttpHeaders.AUTHORIZATION, client.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":5}"))
                .andExpect(status().isConflict());

        long jobId = completedJob(client, inspector);
        mvc.perform(post("/api/jobs/{id}/review", jobId).header(HttpHeaders.AUTHORIZATION, client.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":6}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/jobs/{id}/review", jobId).header(HttpHeaders.AUTHORIZATION, client.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":4,\"comment\":\"Great job\"}"))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/jobs/{id}/review", jobId).header(HttpHeaders.AUTHORIZATION, client.auth())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":1}"))
                .andExpect(status().isConflict());

        mvc.perform(get("/api/jobs/{id}", jobId).header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(jsonPath("$.review.rating").value(4))
                .andExpect(jsonPath("$.inspector.rating").value(4.0))
                .andExpect(jsonPath("$.inspector.reviewCount").value(1));
        mvc.perform(get("/api/inspectors/{id}", inspector.id()).header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(jsonPath("$.reviews[0].comment").value("Great job"))
                .andExpect(jsonPath("$.reviews[0].clientFirstName").value("Test"));
        mvc.perform(get("/api/notifications").header(HttpHeaders.AUTHORIZATION, inspector.auth()))
                .andExpect(jsonPath("$.items[*].type", hasItem("REVIEW_RECEIVED")));
        mvc.perform(get("/api/notifications").header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(jsonPath("$.items[*].type", hasItem("REPORT_READY")));
    }

    @Test
    void refreshCookieKeepsSessionAndResetPasswordRevokesIt() throws Exception {
        mvc.perform(post("/api/auth/refresh").cookie(client.refresh()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.user.email").value(client.email()));
        mvc.perform(post("/api/auth/refresh")).andExpect(status().isNoContent());

        // Reset password: always 204, then the emailed link sets a new password once.
        mvc.perform(post("/api/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"nobody-here@example.com\"}")).andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + client.email() + "\"}")).andExpect(status().isNoContent());
        String token = tokenFromEmail(client.email(), "reset-password");
        String reset = "{\"token\":\"" + token + "\",\"newPassword\":\"brand-new-pass\"}";
        mvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON).content(reset))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON).content(reset))
                .andExpect(status().isBadRequest());

        // Existing sessions end; the old password no longer works; the new one does.
        mvc.perform(post("/api/auth/refresh").cookie(client.refresh())).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + client.email() + "\",\"password\":\"" + PASSWORD + "\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + client.email() + "\",\"password\":\"brand-new-pass\"}"))
                .andExpect(status().isOk())
                .andExpect(cookie().httpOnly("inspecio_refresh", true));

        // Logout revokes the refresh token.
        Account fresh = verifiedClient();
        mvc.perform(post("/api/auth/logout").cookie(fresh.refresh()))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge("inspecio_refresh", 0));
        mvc.perform(post("/api/auth/refresh").cookie(fresh.refresh())).andExpect(status().isUnauthorized());
    }

    @Test
    void emailVerificationLinksAreSingleUseAndResendable() throws Exception {
        Account account = register(Role.CLIENT);
        mvc.perform(get("/api/users/me").header(HttpHeaders.AUTHORIZATION, account.auth()))
                .andExpect(jsonPath("$.emailVerified").value(false));
        String first = tokenFromEmail(account.email(), "verify-email");

        // Resending invalidates the earlier link.
        mvc.perform(post("/api/auth/resend-verification").header(HttpHeaders.AUTHORIZATION, account.auth()))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/verify-email").contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\":\"" + first + "\"}")).andExpect(status().isBadRequest());

        Thread.sleep(100);
        String second = tokenFromEmail(account.email(), "verify-email");
        mvc.perform(post("/api/auth/verify-email").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + second + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emailVerified").value(true));
        mvc.perform(post("/api/auth/resend-verification").header(HttpHeaders.AUTHORIZATION, account.auth()))
                .andExpect(status().isConflict());
    }

    @Test
    void adminApprovesInspectorsAndDeactivatesAccounts() throws Exception {
        mvc.perform(get("/api/admin/stats").header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(status().isForbidden());

        Account pending = register(Role.INSPECTOR);
        verifyEmail(pending.email());
        mvc.perform(get("/api/admin/users").param("pending", "true").param("q", pending.email())
                        .header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].inspectorVerified").value(false));
        mvc.perform(get("/api/admin/stats").header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(jsonPath("$.pendingInspectors").value(greaterThanOrEqualTo(1)));

        mvc.perform(post("/api/admin/users/{id}/approve", pending.id()).header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(jsonPath("$.inspectorVerified").value(true));
        mvc.perform(get("/api/jobs/available").header(HttpHeaders.AUTHORIZATION, pending.auth()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/notifications").header(HttpHeaders.AUTHORIZATION, pending.auth()))
                .andExpect(jsonPath("$.items[0].type").value("ACCOUNT_VERIFIED"));

        // Admin sees every job with full detail.
        long jobId = createJob(client, "BASIC", "[]");
        mvc.perform(get("/api/admin/jobs").param("status", "LISTED").header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(jsonPath("$.items[*].id", hasItem((int) jobId)));
        mvc.perform(get("/api/jobs/{id}", jobId).header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(jsonPath("$.client.email").value(client.email()))
                .andExpect(jsonPath("$.payment.status").value("PAID"));

        // Deactivation blocks the existing access token, refresh and login.
        mvc.perform(post("/api/admin/users/{id}/deactivate", client.id()).header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(jsonPath("$.active").value(false));
        mvc.perform(get("/api/jobs").header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/refresh").cookie(client.refresh())).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + client.email() + "\",\"password\":\"" + PASSWORD + "\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/admin/users/{id}/activate", client.id()).header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(jsonPath("$.active").value(true));
        mvc.perform(post("/api/admin/users/{id}/deactivate", admin.id()).header(HttpHeaders.AUTHORIZATION, admin.auth()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void sharedReportIsPublicWithoutPrivateDetailsUntilRevoked() throws Exception {
        long jobId = completedJob(client, inspector);
        mvc.perform(post("/api/jobs/{id}/report/share", jobId).header(HttpHeaders.AUTHORIZATION, inspector.auth()))
                .andExpect(status().isForbidden());
        String body = mvc.perform(post("/api/jobs/{id}/report/share", jobId).header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = JsonPath.read(body, "$.token");

        mvc.perform(get("/api/public/reports/{token}", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rows[0].assessment").value("WORN"))
                .andExpect(jsonPath("$.job.client.email").value(nullValue()))
                .andExpect(jsonPath("$.job.inspector.phone").value(nullValue()))
                .andExpect(jsonPath("$.job.payment").value(nullValue()))
                .andExpect(jsonPath("$.job.shareToken").value(nullValue()));
        mvc.perform(get("/api/jobs/{id}", jobId).header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(jsonPath("$.shareToken").value(token));

        mvc.perform(delete("/api/jobs/{id}/report/share", jobId).header(HttpHeaders.AUTHORIZATION, client.auth()))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/public/reports/{token}", token)).andExpect(status().isNotFound());
    }
}
