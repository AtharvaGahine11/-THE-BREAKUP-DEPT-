package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class DashboardPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private static final By NAV_USER_MENU = By.cssSelector("[data-testid='nav-user-menu']");
    private static final By NAV_LOGOUT = By.cssSelector("[data-testid='nav-logout']");
    private static final By DASHBOARD_WELCOME = By.cssSelector("[data-testid='dashboard-welcome']");

    public DashboardPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void waitForDashboardLoaded() {
        wait.until(ExpectedConditions.urlContains("/dashboard"));
        wait.until(ExpectedConditions.visibilityOfElementLocated(NAV_USER_MENU));
        wait.until(ExpectedConditions.visibilityOfElementLocated(DASHBOARD_WELCOME));
    }

    public boolean isNavUserMenuVisible() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(NAV_USER_MENU)).isDisplayed();
    }

    public String getWelcomeText() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(DASHBOARD_WELCOME)).getText().trim();
    }

    public void logout() {
        wait.until(ExpectedConditions.elementToBeClickable(NAV_USER_MENU)).click();
        wait.until(ExpectedConditions.elementToBeClickable(NAV_LOGOUT)).click();
        wait.until(ExpectedConditions.invisibilityOfElementLocated(NAV_USER_MENU));
    }
}
