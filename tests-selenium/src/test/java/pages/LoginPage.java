package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class LoginPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private static final By EMAIL_INPUT = By.cssSelector("[data-testid='login-email']");
    private static final By PASSWORD_INPUT = By.cssSelector("[data-testid='login-password']");
    private static final By PASSWORD_TOGGLE = By.cssSelector("[data-testid='login-password-toggle']");
    private static final By SUBMIT_BTN = By.cssSelector("[data-testid='login-submit']");
    private static final By LOGIN_ERROR = By.cssSelector("[data-testid='login-error']");

    public LoginPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/login");
        wait.until(ExpectedConditions.visibilityOfElementLocated(SUBMIT_BTN));
    }

    public void fillCredentials(String email, String password) {
        WebElement emailEl = wait.until(ExpectedConditions.visibilityOfElementLocated(EMAIL_INPUT));
        emailEl.clear();
        emailEl.sendKeys(email);

        WebElement passEl = driver.findElement(PASSWORD_INPUT);
        passEl.clear();
        passEl.sendKeys(password);
    }

    public void submit() {
        WebElement btn = wait.until(ExpectedConditions.elementToBeClickable(SUBMIT_BTN));
        ((JavascriptExecutor) driver).executeScript(
                "arguments[0].scrollIntoView({block: 'center', behavior: 'instant'});", btn);
        btn.click();
    }

    public String getLoginError() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(LOGIN_ERROR)).getText().trim();
    }

    public void togglePasswordVisibility() {
        wait.until(ExpectedConditions.elementToBeClickable(PASSWORD_TOGGLE)).click();
    }

    public String getPasswordInputType() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(PASSWORD_INPUT))
                .getAttribute("type");
    }
}
