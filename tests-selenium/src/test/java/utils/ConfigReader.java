package utils;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class ConfigReader {
    private static final Properties PROPS = new Properties();
    private static final Pattern ENV_PATTERN = Pattern.compile("\\$\\{([^}]+)}");

    static {
        try (InputStream is = ConfigReader.class.getClassLoader().getResourceAsStream("config.properties")) {
            if (is == null) {
                throw new IllegalStateException("config.properties not found on test classpath");
            }
            PROPS.load(is);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load config.properties", e);
        }
    }

    private ConfigReader() {}

    public static String get(String key) {
        String sysProp = System.getProperty(key);
        if (sysProp != null && !sysProp.isBlank()) {
            return resolveEnvPlaceholders(sysProp);
        }

        String envKey = toEnvKey(key);
        String envOverride = System.getenv(envKey);
        if (envOverride != null && !envOverride.isBlank()) {
            return envOverride;
        }

        String raw = PROPS.getProperty(key, "");
        return resolveEnvPlaceholders(raw);
    }

    public static String getBaseUrl() {
        return get("baseUrl").replaceAll("/+$", "");
    }

    public static String getApiUrl() {
        return get("apiUrl").replaceAll("/+$", "");
    }

    public static String getQaUserPassword() {
        String val = get("qaUserPassword");
        if (val == null || val.isBlank()) {
            throw new IllegalStateException("QA_USER_PASSWORD environment variable is required");
        }
        return val;
    }

    public static String getQaAdminPassword() {
        String val = get("qaAdminPassword");
        if (val == null || val.isBlank()) {
            throw new IllegalStateException("QA_ADMIN_PASSWORD environment variable is required");
        }
        return val;
    }

    private static String toEnvKey(String camelKey) {
        return camelKey.replaceAll("([a-z])([A-Z])", "$1_$2").toUpperCase();
    }

    private static String resolveEnvPlaceholders(String input) {
        Matcher matcher = ENV_PATTERN.matcher(input);
        StringBuilder sb = new StringBuilder();
        while (matcher.find()) {
            String envName = matcher.group(1);
            String replacement = System.getenv(envName);
            matcher.appendReplacement(sb, Matcher.quoteReplacement(replacement != null ? replacement : ""));
        }
        matcher.appendTail(sb);
        return sb.toString();
    }
}
