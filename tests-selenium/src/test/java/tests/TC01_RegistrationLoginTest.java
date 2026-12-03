package tests;

import base.BaseTest;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import pages.DashboardPage;
import pages.LoginPage;
import pages.RegisterPage;
import utils.ApiClient;
import utils.ConfigReader;

public class TC01_RegistrationLoginTest extends BaseTest {
    private static final String QA_EMAIL = "qa.user1@example.test";
    private static final String QA_NAME = "QA User One";
    private String qaPassword;

    private RegisterPage registerPage;
    private LoginPage loginPage;
    private DashboardPage dashboardPage;

    @BeforeClass(alwaysRun = true)
    public void prepareTestData() {
        qaPassword = ConfigReader.getQaUserPassword();
        apiClient.resetTestDb();
        registerPage = new RegisterPage(driver, wait);
        loginPage = new LoginPage(driver, wait);
        dashboardPage = new DashboardPage(driver, wait);
    }

    @AfterClass(alwaysRun = true)
    public void cleanupTestData() {
        if (apiClient != null) {
            apiClient.resetTestDb();
        }
    }

    @Test(description = "TC-01: User registration validation, duplicate email, login validation, and password toggle")
    public void testRegistrationAndLoginValidation() {
        // Step 1: Submit empty registration form -> 3 field errors and 0 register network requests
        registerPage.open(baseUrl);
        long requestsBefore = registerPage.countRegisterNetworkRequests();
        registerPage.submit();

        Assert.assertFalse(registerPage.getNameError().isEmpty(), "Expected name error");
        Assert.assertEquals(registerPage.getEmailError(), "Enter a valid email address");
        Assert.assertFalse(registerPage.getPasswordError().isEmpty(), "Expected password error");
        Assert.assertEquals(registerPage.countRegisterNetworkRequests(), requestsBefore,
                "Empty form submission must not dispatch /auth/register request");

        // Step 2: Invalid email "abc" with valid name and password
        registerPage.fillForm(QA_NAME, "abc", qaPassword);
        registerPage.submit();
        Assert.assertEquals(registerPage.getEmailError(), "Enter a valid email address");

        // Step 3: Register qa.user1 with valid data -> /dashboard + nav-user-menu + dashboard-welcome
        registerPage.fillForm(QA_NAME, QA_EMAIL, qaPassword);
        registerPage.submit();
        dashboardPage.waitForDashboardLoaded();
        Assert.assertTrue(dashboardPage.isNavUserMenuVisible(), "nav-user-menu should be visible");
        Assert.assertTrue(dashboardPage.getWelcomeText().contains(QA_NAME),
                "dashboard-welcome should contain display name");

        // Step 4: Log out, register duplicate email -> error message and HTTP 409 confirmed via API
        dashboardPage.logout();
        registerPage.open(baseUrl);
        registerPage.fillForm(QA_NAME, QA_EMAIL, qaPassword);
        registerPage.submit();
        Assert.assertEquals(registerPage.getEmailError(), "This email is already registered");

        ApiClient.ApiResponse dupApiRes = apiClient.registerUser(QA_NAME, QA_EMAIL, qaPassword);
        Assert.assertEquals(dupApiRes.status(), 409, "Expected HTTP 409 on duplicate registration");
        Assert.assertEquals(dupApiRes.body().path("error").path("code").asText(), "EMAIL_TAKEN");

        // Step 5: Open /login, enter correct email and wrong password -> Incorrect email or password
        loginPage.open(baseUrl);
        loginPage.fillCredentials(QA_EMAIL, "WrongPassword999");
        loginPage.submit();
        Assert.assertEquals(loginPage.getLoginError(), "Incorrect email or password");

        // Step 6: Toggle password visibility -> password -> text -> password
        Assert.assertEquals(loginPage.getPasswordInputType(), "password");
        loginPage.togglePasswordVisibility();
        Assert.assertEquals(loginPage.getPasswordInputType(), "text");
        loginPage.togglePasswordVisibility();
        Assert.assertEquals(loginPage.getPasswordInputType(), "password");

        // Step 7: Log in with valid credentials -> /dashboard
        loginPage.fillCredentials(QA_EMAIL, qaPassword);
        loginPage.submit();
        dashboardPage.waitForDashboardLoaded();
        Assert.assertTrue(driver.getCurrentUrl().contains("/dashboard"));
        Assert.assertTrue(dashboardPage.getWelcomeText().contains(QA_NAME));
    }
}
