package base;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import utils.ApiClient;
import utils.ConfigReader;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;

public abstract class BaseTest {
    protected WebDriver driver;
    protected WebDriverWait wait;
    protected String baseUrl;
    protected ApiClient apiClient;
    protected Path downloadDir;

    @BeforeClass(alwaysRun = true)
    public void setUpBase() {
        baseUrl = ConfigReader.getBaseUrl();
        apiClient = new ApiClient(ConfigReader.getApiUrl());
        try {
            downloadDir = Files.createTempDirectory("bd-selenium-downloads-");
        } catch (IOException e) {
            throw new IllegalStateException("Failed to create temp download dir", e);
        }
        driver = DriverFactory.createDriver(downloadDir);
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    @AfterClass(alwaysRun = true)
    public void tearDownBase() {
        if (driver != null) {
            driver.quit();
        }
        if (downloadDir != null) {
            try (var stream = Files.walk(downloadDir)) {
                stream.sorted((a, b) -> b.compareTo(a)).forEach((p) -> {
                    try {
                        Files.deleteIfExists(p);
                    } catch (IOException ignored) {}
                });
            } catch (IOException ignored) {}
        }
    }

    protected WebElement waitVisible(String testId) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(
                By.cssSelector("[data-testid='" + testId + "']")));
    }

    protected WebElement waitClickable(String testId) {
        return wait.until(ExpectedConditions.elementToBeClickable(
                By.cssSelector("[data-testid='" + testId + "']")));
    }
}
