package tests;

import base.BaseTest;
import com.fasterxml.jackson.databind.JsonNode;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import pages.InterviewPage;
import pages.ReportPage;
import utils.ApiClient;
import utils.TestDataLoader;

import java.util.Map;

public class TC03_ScoreCalculationTest extends BaseTest {
    private InterviewPage interviewPage;
    private ReportPage reportPage;
    private JsonNode answersSetA;
    private JsonNode expectedA;

    @BeforeClass(alwaysRun = true)
    public void prepareTestData() {
        apiClient.resetTestDb();
        interviewPage = new InterviewPage(driver, wait);
        reportPage = new ReportPage(driver, wait);
        answersSetA = TestDataLoader.loadJsonResource("fixtures/answers-set-A.json").path("answers");
        expectedA = TestDataLoader.loadJsonResource("fixtures/expected-A.json");
    }

    @AfterClass(alwaysRun = true)
    public void cleanupTestData() {
        if (apiClient != null) {
            apiClient.resetTestDb();
        }
    }

    @Test(description = "TC-03: Backend score calculation, classification, verdict, and submit idempotency")
    public void testScoreCalculationAndIdempotency() {
        // Step 1: Complete quick interview with fixture Set A through UI
        interviewPage.startQuickFromLanding(baseUrl);
        String interviewId = interviewPage.getCurrentInterviewId();
        String guestToken = interviewPage.getGuestTokenFromSessionStorage();
        Assert.assertNotNull(guestToken);

        int total = answersSetA.size();
        Assert.assertEquals(total, 15, "Fixture Set A must contain 15 answers");

        for (int i = 0; i < total; i++) {
            String key = answersSetA.get(i).path("selectedKey").asText();
            interviewPage.selectOption(key);
            if (i < total - 1) {
                interviewPage.clickNext();
                interviewPage.waitForCounter((i + 2) + " of 15");
            }
        }
        interviewPage.clickSubmit();
        reportPage.waitForReportLoaded();

        // Step 2 & 3: Compare rendered scores, classification, verdict to expected-A.json
        String reportCode = reportPage.getReportCode();
        Assert.assertTrue(reportCode.matches("^BD-[A-Z0-9]{4}-\\d{4}$"));

        JsonNode expectedScores = expectedA.path("scores");
        int uiCom = reportPage.getScoreValue("communication");
        int uiRoy = reportPage.getScoreValue("loyalty");
        int uiEff = reportPage.getScoreValue("effort");
        int uiDra = reportPage.getScoreValue("drama");
        int uiCmt = reportPage.getScoreValue("commitment");
        int uiOverall = reportPage.getScoreValue("overall");

        Assert.assertEquals(uiCom, expectedScores.path("communication").asInt());
        Assert.assertEquals(uiRoy, expectedScores.path("loyalty").asInt());
        Assert.assertEquals(uiEff, expectedScores.path("effort").asInt());
        Assert.assertEquals(uiDra, expectedScores.path("drama").asInt());
        Assert.assertEquals(uiCmt, expectedScores.path("commitment").asInt());
        Assert.assertEquals(uiOverall, expectedScores.path("overall").asInt());

        Assert.assertEquals(
                reportPage.getClassificationLabel(),
                expectedA.path("classificationLabel").asText()
        );
        Assert.assertEquals(
                reportPage.getVerdictText(),
                expectedA.path("verdictText").asText()
        );

        // Step 4: Call POST /interviews/:id/submit a second time -> idempotent reportCode & scores
        ApiClient.ApiResponse secondSubmit = apiClient.postWithGuestToken(
                "/interviews/" + interviewId + "/submit",
                Map.of(),
                guestToken
        );
        Assert.assertEquals(secondSubmit.status(), 200);
        Assert.assertEquals(secondSubmit.body().path("data").path("reportCode").asText(), reportCode);
        Assert.assertEquals(
                secondSubmit.body().path("data").path("scores").path("overall").asInt(),
                uiOverall
        );
        Assert.assertEquals(
                secondSubmit.body().path("data").path("classification").path("code").asText(),
                expectedA.path("classificationCode").asText()
        );

        // Step 5: Call GET /reports/:reportCode via ApiClient -> backend authority matches UI
        ApiClient.ApiResponse reportRes = apiClient.getWithGuestToken(
                "/reports/" + reportCode,
                guestToken
        );
        Assert.assertEquals(reportRes.status(), 200);
        JsonNode apiScores = reportRes.body().path("data").path("report").path("scores");
        Assert.assertEquals(apiScores.path("communication").asInt(), uiCom);
        Assert.assertEquals(apiScores.path("loyalty").asInt(), uiRoy);
        Assert.assertEquals(apiScores.path("effort").asInt(), uiEff);
        Assert.assertEquals(apiScores.path("drama").asInt(), uiDra);
        Assert.assertEquals(apiScores.path("commitment").asInt(), uiCmt);
        Assert.assertEquals(apiScores.path("overall").asInt(), uiOverall);
    }
}
