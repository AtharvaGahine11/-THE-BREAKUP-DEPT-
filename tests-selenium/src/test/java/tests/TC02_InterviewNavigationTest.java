package tests;

import base.BaseTest;
import com.fasterxml.jackson.databind.JsonNode;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import pages.InterviewPage;
import utils.ApiClient;

public class TC02_InterviewNavigationTest extends BaseTest {
    private InterviewPage interviewPage;

    @BeforeClass(alwaysRun = true)
    public void prepareTestData() {
        apiClient.resetTestDb();
        interviewPage = new InterviewPage(driver, wait);
    }

    @AfterClass(alwaysRun = true)
    public void cleanupTestData() {
        if (apiClient != null) {
            apiClient.resetTestDb();
        }
    }

    @Test(description = "TC-02: Interview navigation, answer persistence, skip behavior, and submit gating")
    public void testInterviewNavigationAndAnswerValidation() {
        // Step 1: As guest, start a quick interview -> 1 of 15
        interviewPage.startQuickFromLanding(baseUrl);
        Assert.assertEquals(interviewPage.getCounterText(), "1 of 15");
        int progressOnOne = interviewPage.getProgressValue();

        // Step 2: Click Next without answering -> validation message and no counter change
        interviewPage.clickNext();
        Assert.assertEquals(
                interviewPage.getValidationMessage(),
                "Please choose an answer or skip this question"
        );
        Assert.assertEquals(interviewPage.getCounterText(), "1 of 15");
        Assert.assertFalse(interviewPage.isSubmitEnabled(), "btn-submit must be disabled on Q1");

        // Step 3: Select option B on Q1, click Next -> 2 of 15 and progress increased
        interviewPage.selectOption("B");
        interviewPage.clickNext();
        interviewPage.waitForCounter("2 of 15");
        Assert.assertEquals(interviewPage.getCounterText(), "2 of 15");
        int progressOnTwo = interviewPage.getProgressValue();
        Assert.assertTrue(progressOnTwo > progressOnOne,
                "Expected aria-valuenow to increase from " + progressOnOne + " to " + progressOnTwo);

        // Step 4: Click Previous -> 1 of 15 and option B still aria-checked=true
        interviewPage.clickPrev();
        interviewPage.waitForCounter("1 of 15");
        Assert.assertEquals(interviewPage.getCounterText(), "1 of 15");
        Assert.assertTrue(interviewPage.isOptionChecked("B"),
                "Option B should remain selected after navigating back");

        // Step 5: Advance to Q2, select C, go back, return forward -> option C still selected
        interviewPage.clickNext();
        interviewPage.waitForCounter("2 of 15");
        Assert.assertEquals(interviewPage.getCounterText(), "2 of 15");
        interviewPage.selectOption("C");
        interviewPage.clickPrev();
        interviewPage.waitForCounter("1 of 15");
        Assert.assertEquals(interviewPage.getCounterText(), "1 of 15");
        interviewPage.clickNext();
        interviewPage.waitForCounter("2 of 15");
        Assert.assertEquals(interviewPage.getCounterText(), "2 of 15");
        Assert.assertTrue(interviewPage.isOptionChecked("C"),
                "Option C should persist on Q2 across backward/forward navigation");

        // Step 6: On skippable Q2, click Skip -> advances to 3 of 15 and persisted as SKIP in API
        String interviewId = interviewPage.getCurrentInterviewId();
        String guestToken = interviewPage.getGuestTokenFromSessionStorage();
        Assert.assertNotNull(guestToken, "Guest token should exist in sessionStorage");

        interviewPage.clickSkip();
        interviewPage.waitForCounter("3 of 15");
        Assert.assertEquals(interviewPage.getCounterText(), "3 of 15");

        ApiClient.ApiResponse stateRes = apiClient.getWithGuestToken(
                "/interviews/" + interviewId,
                guestToken
        );
        Assert.assertEquals(stateRes.status(), 200);
        JsonNode answersMap = stateRes.body().path("data").path("answersMap");
        Assert.assertEquals(answersMap.path("COM-002").asText(), "SKIP",
                "Q2 (COM-002) should be recorded as SKIP via GET /interviews/:id");

        // Step 7: Answer remaining questions (3 through 15); submit disabled until Q15 answered
        for (int q = 3; q <= 14; q++) {
            Assert.assertFalse(interviewPage.isSubmitEnabled(),
                    "btn-submit must stay disabled on question " + q);
            interviewPage.selectOption("A");
            interviewPage.clickNext();
            interviewPage.waitForCounter((q + 1) + " of 15");
            Assert.assertEquals(interviewPage.getCounterText(), (q + 1) + " of 15");
        }

        // Now on question 15 before answering Q15: submit must still be disabled
        Assert.assertEquals(interviewPage.getCounterText(), "15 of 15");
        Assert.assertFalse(interviewPage.isSubmitEnabled(),
                "btn-submit must remain disabled on Q15 until Q15 is answered");

        interviewPage.selectOption("A");
        Assert.assertTrue(interviewPage.isSubmitEnabled(),
                "btn-submit must be enabled on Q15 after answering all 15 questions");
    }
}
