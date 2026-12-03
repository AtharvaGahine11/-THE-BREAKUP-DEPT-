package utils;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

public class ApiClient {
    private static final ObjectMapper MAPPER = new ObjectMapper();
    private final String apiUrl;
    private final HttpClient client;

    public ApiClient(String apiUrl) {
        this.apiUrl = apiUrl.replaceAll("/+$", "");
        this.client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public record ApiResponse(int status, JsonNode body) {}

    public ApiResponse resetTestDb() {
        return post("/__test__/reset", Map.of(), null);
    }

    public ApiResponse deleteTestUser(String email) {
        return post("/__test__/reset", Map.of("deleteEmail", email), null);
    }

    public ApiResponse registerUser(String displayName, String email, String password) {
        return post("/auth/register", Map.of(
                "displayName", displayName,
                "email", email,
                "password", password
        ), null);
    }

    public ApiResponse loginUser(String email, String password) {
        return post("/auth/login", Map.of(
                "email", email,
                "password", password
        ), null);
    }

    public ApiResponse post(String path, Object payload, String bearerToken) {
        return postWithHeaders(path, payload, bearerToken, null);
    }

    public ApiResponse postWithGuestToken(String path, Object payload, String guestToken) {
        return postWithHeaders(path, payload, null, guestToken);
    }

    private ApiResponse postWithHeaders(String path, Object payload, String bearerToken, String guestToken) {
        try {
            String json = MAPPER.writeValueAsString(payload);
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + path))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json));

            if (bearerToken != null && !bearerToken.isBlank()) {
                builder.header("Authorization", "Bearer " + bearerToken);
            }
            if (guestToken != null && !guestToken.isBlank()) {
                builder.header("X-Guest-Token", guestToken);
            }

            HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            JsonNode tree = response.body() == null || response.body().isBlank()
                    ? null
                    : MAPPER.readTree(response.body());
            return new ApiResponse(response.statusCode(), tree);
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new IllegalStateException("API POST failed for " + path, e);
        }
    }

    public ApiResponse get(String path, String bearerToken) {
        return getWithHeaders(path, bearerToken, null);
    }

    public ApiResponse getWithGuestToken(String path, String guestToken) {
        return getWithHeaders(path, null, guestToken);
    }

    public ApiResponse put(String path, Object payload, String bearerToken) {
        try {
            String json = MAPPER.writeValueAsString(payload);
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + path))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .PUT(HttpRequest.BodyPublishers.ofString(json));

            if (bearerToken != null && !bearerToken.isBlank()) {
                builder.header("Authorization", "Bearer " + bearerToken);
            }

            HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            JsonNode tree = response.body() == null || response.body().isBlank()
                    ? null
                    : MAPPER.readTree(response.body());
            return new ApiResponse(response.statusCode(), tree);
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new IllegalStateException("API PUT failed for " + path, e);
        }
    }

    public ApiResponse patch(String path, Object payload, String bearerToken) {
        return sendMethodWithBody("PATCH", path, payload, bearerToken);
    }

    public ApiResponse delete(String path, String bearerToken) {
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + path))
                    .timeout(Duration.ofSeconds(10))
                    .DELETE();

            if (bearerToken != null && !bearerToken.isBlank()) {
                builder.header("Authorization", "Bearer " + bearerToken);
            }

            HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            JsonNode tree = response.body() == null || response.body().isBlank()
                    ? null
                    : MAPPER.readTree(response.body());
            return new ApiResponse(response.statusCode(), tree);
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new IllegalStateException("API DELETE failed for " + path, e);
        }
    }

    private ApiResponse sendMethodWithBody(String method, String path, Object payload, String bearerToken) {
        try {
            String json = MAPPER.writeValueAsString(payload);
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + path))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .method(method, HttpRequest.BodyPublishers.ofString(json));

            if (bearerToken != null && !bearerToken.isBlank()) {
                builder.header("Authorization", "Bearer " + bearerToken);
            }

            HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            JsonNode tree = response.body() == null || response.body().isBlank()
                    ? null
                    : MAPPER.readTree(response.body());
            return new ApiResponse(response.statusCode(), tree);
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new IllegalStateException("API " + method + " failed for " + path, e);
        }
    }

    private ApiResponse getWithHeaders(String path, String bearerToken, String guestToken) {
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + path))
                    .timeout(Duration.ofSeconds(10))
                    .GET();

            if (bearerToken != null && !bearerToken.isBlank()) {
                builder.header("Authorization", "Bearer " + bearerToken);
            }
            if (guestToken != null && !guestToken.isBlank()) {
                builder.header("X-Guest-Token", guestToken);
            }

            HttpResponse<String> response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            JsonNode tree = response.body() == null || response.body().isBlank()
                    ? null
                    : MAPPER.readTree(response.body());
            return new ApiResponse(response.statusCode(), tree);
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new IllegalStateException("API GET failed for " + path, e);
        }
    }
}
