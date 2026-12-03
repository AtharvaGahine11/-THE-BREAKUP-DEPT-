package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class HallOfFamePage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    public HallOfFamePage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open(String baseUrl) {
        driver.get(baseUrl + "/hall-of-fame");
    }

    public WebElement waitForCard(String reportCode) {
        By cardLocator = By.cssSelector("[data-testid='hof-card-" + reportCode + "']");
        return wait.until(ExpectedConditions.visibilityOfElementLocated(cardLocator));
    }

    public int getCardVoteCount(String reportCode) {
        WebElement card = waitForCard(reportCode);
        String text = card.findElement(By.cssSelector("[data-testid='vote-count']")).getText().trim();
        return Integer.parseInt(text);
    }

    public void clickVoteOnCard(String reportCode) {
        WebElement card = waitForCard(reportCode);
        WebElement voteBtn = card.findElement(By.cssSelector("[data-testid='btn-vote']"));
        ((JavascriptExecutor) driver).executeScript(
                "arguments[0].scrollIntoView({block: 'center', behavior: 'instant'});", voteBtn);
        wait.until(ExpectedConditions.elementToBeClickable(voteBtn)).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(
                By.cssSelector("[data-testid='hof-card-" + reportCode + "'] [data-testid='btn-unvote']")));
    }

    public boolean isUnvoteVisibleOnCard(String reportCode) {
        WebElement card = waitForCard(reportCode);
        return card.findElement(By.cssSelector("[data-testid='btn-unvote']")).isDisplayed();
    }
}
