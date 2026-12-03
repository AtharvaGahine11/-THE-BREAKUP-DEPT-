package tests;

import base.BaseTest;
import com.fasterxml.jackson.databind.JsonNode;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import pages.DashboardPage;
import pages.HallOfFamePage;
import pages.LeaderboardPage;
import pages.LoginPage;
import pages.ReportPage;
import utils.ApiClient;
import utils.ConfigReader;
import utils.TestDataLoader;

import java.util.Map;

public class TC05_VotingLeaderboardTest extends BaseTest {
    private static final String USER1_EMAIL = "qa.user1@example.test";
    private static final String USER1_NAME = "QA User One";
    private static final String USER2_EMAIL = "qa.user2@example.test";
    private static final String USER2_NAME = "QA User Two";

    private String qaPassword;
    private String token1;
    private String token2;
    private String reportCode;
    private int initialCount;

    private LoginPage loginPage;
    private DashboardPage dashboardPage;
    private HallOfFamePage hallOfFamePage;
    private LeaderboardPage leaderboardPage;
    private ReportPage reportPage;

    @BeforeClass(alwaysRun = true)
    public void prepareCommunityFixture() {
        qaPassword = ConfigReader.getQaUserPassword();
        apiClient.resetTestDb();

        ApiClient.ApiResponse reg1 = apiClient.registerUser(USER1_NAME, USER1_EMAIL, qaPassword);
        Assert.assertEquals(reg1.status(), 201);
        token1 = reg1.body().path("data").path("token").asText();

        ApiClient.ApiResponse reg2 = apiClient.registerUser(USER2_NAME, USER2_EMAIL, qaPassword);
        Assert.assertEquals(reg2.status(), 201);
        token2 = reg2.body().path("data").path("token").asText();

        ApiClient.ApiResponse start = apiClient.post("/interviews", Map.of("mode", "quick"), token1);
        Assert.assertEquals(start.status(), 201);
        String interviewId = start.body().path("data").path("interviewId").asText();

        JsonNode answersSetA = TestDataLoader.loadJsonResource("fixtures/answers-set-A.json").path("answers");
        for (int i = 0; i < answersSetA.size(); i++) {
            String code = answersSetA.get(i).path("code").asText();
            String key = answersSetA.get(i).path("selectedKey").asText();
            apiClient.put("/interviews/" + interviewId + "/answers/" + code, Map.of("selectedKey", key), token1);
        }

        ApiClient.ApiResponse submit = apiClient.post("/interviews/" + interviewId + "/submit", Map.of(), token1);
        Assert.assertEquals(submit.status(), 200);
        reportCode = submit.body().path("data").path("reportCode").asText();

        ApiClient.ApiResponse vis = apiClient.patch(
                "/reports/" + reportCode + "/visibility",
                Map.of("visibility", "public_anonymous"),
                token1
        );
        Assert.assertEquals(vis.status(), 200);

        loginPage = new LoginPage(driver, wait);
        dashboardPage = new DashboardPage(driver, wait);
        hallOfFamePage = new HallOfFamePage(driver, wait);
        leaderboardPage = new LeaderboardPage(driver, wait);
        reportPage = new ReportPage(driver, wait);
    }

    @AfterClass(alwaysRun = true)
    public void cleanupVotesAndData() {
        if (apiClient != null && token2 != null && reportCode != null) {
            ApiClient.ApiResponse unvote = apiClient.delete("/reports/" + reportCode + "/votes", token2);
            if (unvote.status() == 200) {
                Assert.assertEquals(unvote.body().path("data").path("voteCount").asInt(), initialCount);
            }
            apiClient.resetTestDb();
        }
    }

    @Test(description = "TC-05: Voting, duplicate prevention, own-report block, and leaderboard persistence")
    public void testCommunityVotingAndLeaderboard() {
        // Step 1: Log in as qa.user2, open /hall-of-fame, find card, record N
        loginPage.open(baseUrl);
        loginPage.fillCredentials(USER2_EMAIL, qaPassword);
        loginPage.submit();
        dashboardPage.waitForDashboardLoaded();

        hallOfFamePage.open(baseUrl);
        initialCount = hallOfFamePage.getCardVoteCount(reportCode);

        // Step 2: Click btn-vote -> voteCount = N+1 and btn-unvote visible
        hallOfFamePage.clickVoteOnCard(reportCode);
        Assert.assertTrue(hallOfFamePage.isUnvoteVisibleOnCard(reportCode));
        Assert.assertEquals(hallOfFamePage.getCardVoteCount(reportCode), initialCount + 1);

        // Step 3: Duplicate vote via ApiClient -> 409 ALREADY_VOTED and expected message
        ApiClient.ApiResponse dupVote = apiClient.post("/reports/" + reportCode + "/votes", Map.of(), token2);
        Assert.assertEquals(dupVote.status(), 409);
        Assert.assertEquals(dupVote.body().path("error").path("code").asText(), "ALREADY_VOTED");
        Assert.assertEquals(
                dupVote.body().path("error").path("message").asText(),
                "You have already voted for this report"
        );

        // Step 4: Log in as qa.user1, open own public report -> btn-vote absent, vote-error shown
        dashboardPage.logout();
        loginPage.open(baseUrl);
        loginPage.fillCredentials(USER1_EMAIL, qaPassword);
        loginPage.submit();
        dashboardPage.waitForDashboardLoaded();

        reportPage.open(baseUrl, reportCode);
        reportPage.waitForReportLoaded();
        Assert.assertFalse(reportPage.isVoteButtonPresent(), "Owner must not see btn-vote on own report");
        Assert.assertEquals(reportPage.getVoteErrorText(), "You cannot vote on your own report");

        // Step 5: Open /leaderboard, click top_voted tab -> row present with N+1
        leaderboardPage.open(baseUrl);
        leaderboardPage.selectTab("top_voted");
        Assert.assertEquals(leaderboardPage.getRowVoteCount(reportCode), initialCount + 1);

        // Step 6: Log out, reload leaderboard as guest -> same count N+1
        dashboardPage.logout();
        leaderboardPage.open(baseUrl);
        leaderboardPage.selectTab("top_voted");
        Assert.assertEquals(leaderboardPage.getRowVoteCount(reportCode), initialCount + 1);
    }
}
