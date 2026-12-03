package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class InterviewPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private static final By HERO_CTA_START = By.cssSelector("[data-testid='hero-cta-start']");
    private static final By MODE_QUICK_BTN = By.cssSelector("[data-testid='interview-start-mode-quick']");
    private static final By PROGRESS_BAR = By.cssSelector("[data-testid='interview-progress']");
    private static final By QUESTION_COUNTER = By.cssSelector("[data-testid='question-counter']");
    private static final By QUESTION_PROMPT = By.cssSelector("[data-testid='question-prompt']");
    private static final By BTN_PREV = By.cssSelector("[data-testid='btn-prev']");
    private static final By BTN_NEXT = By.cssSelector("[data-testid='btn-next']");
    private static final By BTN_SKIP = By.cssSelector("[data-testid='btn-skip']");
    private static final By BTN_SUBMIT = By.cssSelector("[data-testid='btn-submit']");
    private static final By VALIDATION_MSG = By.cssSelector("[data-testid='validation-message']");

    public InterviewPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void startQuickFromLanding(String baseUrl) {
        driver.get(baseUrl + "/");
        scrollAndClick(HERO_CTA_START);
        scrollAndClick(MODE_QUICK_BTN);
        wait.until(ExpectedConditions.visibilityOfElementLocated(QUESTION_COUNTER));
        wait.until(ExpectedConditions.visibilityOfElementLocated(QUESTION_PROMPT));
    }

    public String getCounterText() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(QUESTION_COUNTER)).getText().trim();
    }

    public void waitForCounter(String expectedText) {
        wait.until(ExpectedConditions.textToBe(QUESTION_COUNTER, expectedText));
    }

    public int getProgressValue() {
        String val = wait.until(ExpectedConditions.visibilityOfElementLocated(PROGRESS_BAR))
                .getDomAttribute("aria-valuenow");
        return Integer.parseInt(val);
    }

    public void selectOption(String key) {
        By optionLocator = By.cssSelector("[data-testid='answer-option-" + key + "']");
        scrollAndClick(optionLocator);
    }

    public boolean isOptionChecked(String key) {
        By optionLocator = By.cssSelector("[data-testid='answer-option-" + key + "']");
        String checked = wait.until(ExpectedConditions.visibilityOfElementLocated(optionLocator))
                .getDomAttribute("aria-checked");
        return "true".equals(checked);
    }

    public void clickNext() {
        scrollAndClick(BTN_NEXT);
    }

    public void clickPrev() {
        scrollAndClick(BTN_PREV);
    }

    public void clickSkip() {
        scrollAndClick(BTN_SKIP);
    }

    public void clickSubmit() {
        scrollAndClick(BTN_SUBMIT);
    }

    public String getValidationMessage() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(VALIDATION_MSG)).getText().trim();
    }

    public boolean isSubmitEnabled() {
        WebElement submit = wait.until(ExpectedConditions.presenceOfElementLocated(BTN_SUBMIT));
        return submit.isEnabled();
    }

    public String getCurrentInterviewId() {
        String url = driver.getCurrentUrl();
        String[] parts = url.split("/interview/");
        return parts.length > 1 ? parts[1].split("[/?#]")[0] : "";
    }

    public String getGuestTokenFromSessionStorage() {
        Object token = ((JavascriptExecutor) driver).executeScript(
                "return window.sessionStorage.getItem('bd_guest_token');"
        );
        return token != null ? token.toString() : null;
    }

    private void scrollAndClick(By locator) {
        WebElement el = wait.until(ExpectedConditions.elementToBeClickable(locator));
        ((JavascriptExecutor) driver).executeScript(
                "arguments[0].scrollIntoView({block: 'center', behavior: 'instant'});", el);
        el.click();
    }
}
