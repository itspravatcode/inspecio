package com.inspecio;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobLifecycleIntegrationTest {

    // Smallest valid PNG: 1x1 transparent pixel.
    private static final byte[] PNG = java.util.Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==");

    @Autowired
    MockMvc mvc;

    String client;
    String inspector;
    String otherInspector;

    @BeforeEach
    void setUp() throws Exception {
        client = register("CLIENT");
        inspector = register("INSPECTOR");
        otherInspector = register("INSPECTOR");
    }

    @Test
    void fullLifecycleProducesLinkedReport() throws Exception {
        long jobId = createJob(client, "PREMIUM", "[\"Kitchen\", \"Balcony\"]");

        // Price is computed by the server: 6000 + 2 places x 250.
        mvc.perform(get("/api/jobs/{id}", jobId).header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(6500))
                .andExpect(jsonPath("$.payment.status").value("PAID"));

        // Inspectors browsing listed jobs do not see the client's contact details.
        mvc.perform(get("/api/jobs/available").header(HttpHeaders.AUTHORIZATION, inspector))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + jobId + ")].client.email").value(org.hamcrest.Matchers.contains(nullValue())));

        mvc.perform(post("/api/jobs/{id}/accept", jobId).header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/jobs/{id}/accept", jobId).header(HttpHeaders.AUTHORIZATION, inspector))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.client.email").exists());
        mvc.perform(post("/api/jobs/{id}/accept", jobId).header(HttpHeaders.AUTHORIZATION, otherInspector))
                .andExpect(status().isNotFound());

        // Final check is not open yet.
        addItem(inspector, jobId, "{\"checkType\":\"FINAL\",\"itemName\":\"Sink\",\"condition\":\"GOOD\",\"description\":\"ok\"}")
                .andExpect(status().isConflict());

        long sink = id(addItem(inspector, jobId,
                "{\"checkType\":\"INITIAL\",\"itemName\":\"Sink\",\"condition\":\"GOOD\",\"description\":\"Clean\"}")
                .andExpect(status().isCreated()));
        long door = id(addItem(inspector, jobId,
                "{\"checkType\":\"INITIAL\",\"itemName\":\"Door\",\"condition\":\"POOR\",\"description\":\"Hinge loose\"}")
                .andExpect(status().isCreated()));

        // Client cannot see an unsubmitted check.
        mvc.perform(get("/api/jobs/{id}/items", jobId).header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(jsonPath("$", hasSize(0)));

        completeCheck(inspector, jobId, "INITIAL").andExpect(jsonPath("$.status").value("INITIAL_CHECK_DONE"));
        completeCheck(inspector, jobId, "INITIAL").andExpect(status().isConflict());

        mvc.perform(get("/api/jobs/{id}/items", jobId).header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(jsonPath("$", hasSize(2)));

        // Record final readings in a different order than the initial ones.
        addItem(inspector, jobId, "{\"checkType\":\"FINAL\",\"initialItemId\":" + door
                + ",\"condition\":\"GOOD\",\"description\":\"Hinge fixed\"}").andExpect(status().isCreated());
        completeCheck(inspector, jobId, "FINAL")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail", containsString("Sink")));
        addItem(inspector, jobId, "{\"checkType\":\"FINAL\",\"initialItemId\":" + door
                + ",\"condition\":\"GOOD\",\"description\":\"again\"}").andExpect(status().isConflict());
        addItem(inspector, jobId, "{\"checkType\":\"FINAL\",\"initialItemId\":" + sink
                + ",\"condition\":\"FAIR\",\"description\":\"Stained\"}").andExpect(status().isCreated());
        addItem(inspector, jobId, "{\"checkType\":\"FINAL\",\"itemName\":\"Mirror\",\"condition\":\"POOR\",\"description\":\"Cracked\"}")
                .andExpect(status().isCreated());

        completeCheck(inspector, jobId, "FINAL").andExpect(jsonPath("$.status").value("COMPLETED"));

        mvc.perform(get("/api/jobs/{id}/report", jobId).header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rows", hasSize(3)))
                .andExpect(jsonPath("$.rows[0].itemName").value("Sink"))
                .andExpect(jsonPath("$.rows[0].assessment").value("WORN"))
                .andExpect(jsonPath("$.rows[1].itemName").value("Door"))
                .andExpect(jsonPath("$.rows[1].assessment").value("REPAIRED"))
                .andExpect(jsonPath("$.rows[2].assessment").value("NEW_FINDING"))
                .andExpect(jsonPath("$.summary.deteriorated").value(1))
                .andExpect(jsonPath("$.summary.improved").value(1))
                .andExpect(jsonPath("$.summary.newFindings").value(1));

        mvc.perform(get("/api/jobs/{id}/report", jobId).header(HttpHeaders.AUTHORIZATION, otherInspector))
                .andExpect(status().isNotFound());
    }

    @Test
    void validatesInputAndAuthentication() throws Exception {
        mvc.perform(get("/api/jobs")).andExpect(status().isUnauthorized());

        mvc.perform(post("/api/jobs").header(HttpHeaders.AUTHORIZATION, client)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"packageType\":\"PREMIUM\",\"address\":\"x\",\"places\":[],\"paymentMethod\":\"UPI\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", containsString("at least one place")));

        mvc.perform(post("/api/jobs").header(HttpHeaders.AUTHORIZATION, client)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"packageType\":\"BASIC\",\"address\":\"\",\"paymentMethod\":\"UPI\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.address").exists());

        mvc.perform(post("/api/jobs").header(HttpHeaders.AUTHORIZATION, inspector)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"packageType\":\"BASIC\",\"address\":\"x\",\"paymentMethod\":\"UPI\"}"))
                .andExpect(status().isForbidden());

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nobody@example.com\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void clientCanUploadPhotosAndCancelListedJob() throws Exception {
        long jobId = createJob(client, "BASIC", "[]");
        MockMultipartFile image = new MockMultipartFile("images", "room.png", "image/png", PNG);
        String url = JsonPath.read(mvc.perform(multipart("/api/jobs/{id}/images", jobId).file(image)
                        .header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.images", hasSize(1)))
                .andReturn().getResponse().getContentAsString(), "$.images[0].url");

        mvc.perform(get(url)).andExpect(status().isOk());

        MockMultipartFile text = new MockMultipartFile("images", "notes.txt", "text/plain", "hi".getBytes());
        mvc.perform(multipart("/api/jobs/{id}/images", jobId).file(text).header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/jobs/{id}/cancel", jobId).header(HttpHeaders.AUTHORIZATION, client))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"))
                .andExpect(jsonPath("$.payment.status").value("REFUNDED"));
        mvc.perform(post("/api/jobs/{id}/accept", jobId).header(HttpHeaders.AUTHORIZATION, inspector))
                .andExpect(status().isNotFound());
    }

    private String register(String role) throws Exception {
        String email = role.toLowerCase() + "-" + UUID.randomUUID() + "@example.com";
        String body = """
                {"fullName":"Test %s","email":"%s","password":"secret-pass","phone":"+91 99999 00000",
                 "address":"1 Test Street","role":"%s"}""".formatted(role, email, role);
        String response = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + JsonPath.read(response, "$.token");
    }

    private long createJob(String token, String type, String places) throws Exception {
        String body = """
                {"packageType":"%s","address":"7 Test Lane","places":%s,"paymentMethod":"UPI"}""".formatted(type, places);
        return id(mvc.perform(post("/api/jobs").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()));
    }

    private ResultActions addItem(String token, long jobId, String json) throws Exception {
        MockMultipartFile item = new MockMultipartFile("item", "", MediaType.APPLICATION_JSON_VALUE,
                json.getBytes(StandardCharsets.UTF_8));
        MockMultipartFile photo = new MockMultipartFile("photo", "photo.png", "image/png", PNG);
        return mvc.perform(multipart("/api/jobs/{id}/items", jobId).file(item).file(photo)
                .header(HttpHeaders.AUTHORIZATION, token));
    }

    private ResultActions completeCheck(String token, long jobId, String type) throws Exception {
        return mvc.perform(post("/api/jobs/{id}/checks/{type}/complete", jobId, type)
                .header(HttpHeaders.AUTHORIZATION, token));
    }

    private static long id(ResultActions result) throws Exception {
        Number id = JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
        return id.longValue();
    }
}
