package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class RegisterPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private static final By NAME_INPUT = By.cssSelector("[data-testid='register-name']");
    private static final By EMAIL_INPUT = By.cssSelector("[data-testid='register-email']");
    private static final By PASSWORD_INPUT = By.cssSelector("[data-testid='register-password']");
    private static final By SUBMIT_BTN = By.cssSelector("[data-testid='register-submit']");
    private static final By ERROR_NAME = By.cssSelector("[data-testid='register-error-name']");
    private static final By ERROR_EMAIL = By.cssSelector("[data-testid='register-error-email']");
    private static final By ERROR_PASSWORD = By.cssSelector("[data-testid='register-error-password']");

    public RegisterPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/register");
        wait.until(ExpectedConditions.visibilityOfElementLocated(SUBMIT_BTN));
    }

    public void fillForm(String name, String email, String password) {
        WebElement nameEl = wait.until(ExpectedConditions.visibilityOfElementLocated(NAME_INPUT));
        nameEl.clear();
        nameEl.sendKeys(name);

        WebElement emailEl = driver.findElement(EMAIL_INPUT);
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

    public String getNameError() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(ERROR_NAME)).getText().trim();
    }

    public String getEmailError() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(ERROR_EMAIL)).getText().trim();
    }

    public String getPasswordError() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(ERROR_PASSWORD)).getText().trim();
    }

    public long countRegisterNetworkRequests() {
        Object count = ((JavascriptExecutor) driver).executeScript(
                "return performance.getEntriesByType('resource')" +
                ".filter(e => e.name.includes('/auth/register')).length;"
        );
        return ((Number) count).longValue();
    }
}
