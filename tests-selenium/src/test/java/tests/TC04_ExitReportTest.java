package tests;

import base.BaseTest;
import com.fasterxml.jackson.databind.JsonNode;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.logging.LogEntry;
import org.openqa.selenium.logging.LogType;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import pages.DashboardPage;
import pages.LoginPage;
import pages.ReportPage;
import utils.ApiClient;
import utils.ConfigReader;
import utils.TestDataLoader;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

public class TC04_ExitReportTest extends BaseTest {
    private static final String QA_EMAIL = "qa.user1@example.test";
    private static final String QA_NAME = "QA User One";

    private String qaPassword;
    private String qaToken;
    private String reportCode;

    private LoginPage loginPage;
    private DashboardPage dashboardPage;
    private ReportPage reportPage;

    @BeforeClass(alwaysRun = true)
    public void prepareReportFixture() {
        qaPassword = ConfigReader.getQaUserPassword();
        apiClient.resetTestDb();

        ApiClient.ApiResponse regRes = apiClient.registerUser(QA_NAME, QA_EMAIL, qaPassword);
        Assert.assertEquals(regRes.status(), 201);
        qaToken = regRes.body().path("data").path("token").asText();

        ApiClient.ApiResponse startRes = apiClient.post("/interviews", Map.of("mode", "quick"), qaToken);
        Assert.assertEquals(startRes.status(), 201);
        String interviewId = startRes.body().path("data").path("interviewId").asText();
        JsonNode answersSetA = TestDataLoader.loadJsonResource("fixtures/answers-set-A.json").path("answers");

        for (int i = 0; i < answersSetA.size(); i++) {
            String code = answersSetA.get(i).path("code").asText();
            String key = answersSetA.get(i).path("selectedKey").asText();
            ApiClient.ApiResponse putRes = apiClient.put(
                    "/interviews/" + interviewId + "/answers/" + code,
                    Map.of("selectedKey", key),
                    qaToken
            );
            Assert.assertEquals(putRes.status(), 200);
        }

        ApiClient.ApiResponse submitRes = apiClient.post("/interviews/" + interviewId + "/submit", Map.of(), qaToken);
        Assert.assertEquals(submitRes.status(), 200);
        reportCode = submitRes.body().path("data").path("reportCode").asText();

        loginPage = new LoginPage(driver, wait);
        dashboardPage = new DashboardPage(driver, wait);
        reportPage = new ReportPage(driver, wait);
    }

    @AfterClass(alwaysRun = true)
    public void cleanup() {
        if (apiClient != null) {
            apiClient.resetTestDb();
        }
    }

    @Test(description = "TC-04: Exit report sections, PDF export, visibility persistence, and private 404")
    public void testExitReportGenerationAndPrivacy() {
        // Step 1: Log in as qa.user1 and open report as owner
        loginPage.open(baseUrl);
        loginPage.fillCredentials(QA_EMAIL, qaPassword);
        loginPage.submit();
        dashboardPage.waitForDashboardLoaded();

        reportPage.open(baseUrl, reportCode);
        reportPage.waitForReportLoaded();

        List<LogEntry> severeErrors = driver.manage().logs().get(LogType.BROWSER).getAll().stream()
                .filter(e -> e.getLevel().getName().equals("SEVERE"))
                .toList();
        Assert.assertTrue(severeErrors.isEmpty(), "Expected zero severe browser console errors: " + severeErrors);

        // Step 2: Assert all required test IDs exist
        String[] requiredIds = {
                "report-id", "report-date", "report-status-stamp", "score-ring",
                "dept-bar-communication", "dept-bar-loyalty", "dept-bar-effort",
                "dept-bar-drama", "dept-bar-commitment",
                "classification-card",
                "dept-comment-communication", "dept-comment-loyalty", "dept-comment-effort",
                "dept-comment-drama", "dept-comment-commitment",
                "observations-positive", "observations-reflection", "verdict-block",
                "btn-download-pdf", "btn-download-card", "visibility-toggle", "report-disclaimer"
        };
        for (String id : requiredIds) {
            Assert.assertTrue(reportPage.isTestIdVisible(id), "Missing report element: " + id);
        }

        // Step 3: Assert report-id matches ^BD-[A-Z0-9]{4}-\d{4}$
        Assert.assertTrue(reportPage.getReportCode().matches("^BD-[A-Z0-9]{4}-\\d{4}$"));

        // Step 4: Assert exactly five dept-bar elements with 0..100 data-value
        List<WebElement> deptBars = reportPage.getDepartmentBars();
        Assert.assertEquals(deptBars.size(), 5);
        for (WebElement bar : deptBars) {
            int val = Integer.parseInt(bar.getDomAttribute("data-value"));
            Assert.assertTrue(val >= 0 && val <= 100, "Score out of range: " + val);
        }

        // Step 5: Click btn-download-pdf and wait for BD-*.pdf file in downloadDir
        reportPage.clickDownloadPdf();
        Path downloadedPdf = wait.until((d) -> {
            try (var stream = Files.list(downloadDir)) {
                return stream
                        .filter(p -> {
                            String name = p.getFileName().toString();
                            try {
                                return name.startsWith("BD-") && name.endsWith(".pdf") && Files.size(p) > 0;
                            } catch (IOException e) {
                                return false;
                            }
                        })
                        .findFirst()
                        .orElse(null);
            } catch (IOException e) {
                return null;
            }
        });
        Assert.assertNotNull(downloadedPdf, "Expected downloaded PDF starting with BD-");

        // Also verify PNG card export completes cleanly
        reportPage.clickDownloadCard();
        Path downloadedPng = wait.until((d) -> {
            try (var stream = Files.list(downloadDir)) {
                return stream
                        .filter(p -> {
                            String name = p.getFileName().toString();
                            try {
                                return name.startsWith("BD-") && name.endsWith(".png") && Files.size(p) > 0;
                            } catch (IOException e) {
                                return false;
                            }
                        })
                        .findFirst()
                        .orElse(null);
            } catch (IOException e) {
                return null;
            }
        });
        Assert.assertNotNull(downloadedPng, "Expected downloaded PNG card starting with BD-");

        // Step 6: Toggle visibility -> public_anonymous (aria-checked=true) and verify API
        Assert.assertEquals(reportPage.getVisibilityAriaChecked(), "false");
        reportPage.toggleVisibilityAndWait("true");

        ApiClient.ApiResponse pubRes = apiClient.get("/reports/" + reportCode, qaToken);
        Assert.assertEquals(pubRes.status(), 200);
        Assert.assertEquals(
                pubRes.body().path("data").path("report").path("visibility").asText(),
                "public_anonymous"
        );

        // Step 7: Reload and assert toggle persists
        driver.navigate().refresh();
        reportPage.waitForReportLoaded();
        Assert.assertEquals(reportPage.getVisibilityAriaChecked(), "true");

        // Step 8: Toggle back to private, log out, open URL -> 404 not-found-page
        reportPage.toggleVisibilityAndWait("false");
        dashboardPage.logout();
        reportPage.open(baseUrl, reportCode);
        Assert.assertTrue(reportPage.isNotFoundVisible(), "Expected 404 not-found-page for private report when logged out");
    }
}
