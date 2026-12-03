package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.util.List;

public class ReportPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private static final By REPORT_ID = By.cssSelector("[data-testid='report-id']");
    private static final By CLASSIFICATION_LABEL = By.cssSelector("[data-testid='classification-label']");
    private static final By VERDICT_TEXT = By.cssSelector("[data-testid='verdict-text']");
    private static final By DEPT_BARS = By.cssSelector("[data-testid^='dept-bar-']");
    private static final By BTN_DOWNLOAD_PDF = By.cssSelector("[data-testid='btn-download-pdf']");
    private static final By BTN_DOWNLOAD_CARD = By.cssSelector("[data-testid='btn-download-card']");
    private static final By VISIBILITY_TOGGLE = By.cssSelector("[data-testid='visibility-toggle']");
    private static final By NOT_FOUND_PAGE = By.cssSelector("[data-testid='not-found-page']");
    private static final By BTN_VOTE = By.cssSelector("[data-testid='btn-vote']");
    private static final By VOTE_ERROR = By.cssSelector("[data-testid='vote-error']");

    public ReportPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open(String baseUrl, String reportCode) {
        driver.get(baseUrl + "/reports/" + reportCode);
    }

    public void waitForReportLoaded() {
        wait.until(ExpectedConditions.urlContains("/reports/BD-"));
        wait.until(ExpectedConditions.visibilityOfElementLocated(REPORT_ID));
        wait.until(ExpectedConditions.visibilityOfElementLocated(CLASSIFICATION_LABEL));
    }

    public String getReportCode() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(REPORT_ID)).getText().trim();
    }

    public int getScoreValue(String dimension) {
        By locator = By.cssSelector("[data-testid='score-" + dimension + "']");
        String val = wait.until(ExpectedConditions.visibilityOfElementLocated(locator))
                .getDomAttribute("data-value");
        return Integer.parseInt(val);
    }

    public String getClassificationLabel() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(CLASSIFICATION_LABEL)).getText().trim();
    }

    public String getVerdictText() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(VERDICT_TEXT)).getText().trim();
    }

    public boolean isTestIdVisible(String testId) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(
                By.cssSelector("[data-testid='" + testId + "']"))).isDisplayed();
    }

    public List<WebElement> getDepartmentBars() {
        return wait.until(ExpectedConditions.visibilityOfAllElementsLocatedBy(DEPT_BARS));
    }

    public void clickDownloadPdf() {
        scrollAndClick(BTN_DOWNLOAD_PDF);
    }

    public void clickDownloadCard() {
        scrollAndClick(BTN_DOWNLOAD_CARD);
    }

    public void toggleVisibilityAndWait(String expectedAriaChecked) {
        scrollAndClick(VISIBILITY_TOGGLE);
        wait.until(ExpectedConditions.attributeToBe(VISIBILITY_TOGGLE, "aria-checked", expectedAriaChecked));
    }

    public String getVisibilityAriaChecked() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(VISIBILITY_TOGGLE))
                .getDomAttribute("aria-checked");
    }

    public boolean isNotFoundVisible() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(NOT_FOUND_PAGE)).isDisplayed();
    }

    public boolean isVoteButtonPresent() {
        return !driver.findElements(BTN_VOTE).isEmpty();
    }

    public String getVoteErrorText() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(VOTE_ERROR)).getText().trim();
    }

    private void scrollAndClick(By locator) {
        WebElement el = wait.until(ExpectedConditions.elementToBeClickable(locator));
        ((JavascriptExecutor) driver).executeScript(
                "arguments[0].scrollIntoView({block: 'center', behavior: 'instant'});", el);
        el.click();
    }
}
