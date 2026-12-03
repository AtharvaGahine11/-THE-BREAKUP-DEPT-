package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class LeaderboardPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    public LeaderboardPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/leaderboard");
    }

    public void selectTab(String category) {
        By tabLocator = By.cssSelector("[data-testid='leaderboard-tab-" + category + "']");
        WebElement tab = wait.until(ExpectedConditions.elementToBeClickable(tabLocator));
        ((JavascriptExecutor) driver).executeScript(
                "arguments[0].scrollIntoView({block: 'center', behavior: 'instant'});", tab);
        tab.click();
    }

    public WebElement waitForRow(String reportCode) {
        By rowLocator = By.cssSelector("[data-testid='leaderboard-row-" + reportCode + "']");
        return wait.until(ExpectedConditions.visibilityOfElementLocated(rowLocator));
    }

    public int getRowVoteCount(String reportCode) {
        WebElement row = waitForRow(reportCode);
        String text = row.findElement(By.cssSelector("[data-testid='vote-count']")).getText().trim();
        return Integer.parseInt(text);
    }
}
