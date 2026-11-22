package Model;

public class Guide {
    private long code;
    private String title;
    private String description;
    private String category;
    private java.math.BigDecimal estimatedCost;
    private boolean requiresRegularization;

    public Guide(long code, String title, String description, String category, java.math.BigDecimal estimatedCost, boolean requiresRegularization) {
        this.code = code;
        this.title = title;
        this.description = description;
        this.category = category;
        this.estimatedCost = estimatedCost;
        this.requiresRegularization = requiresRegularization;
    }

    public long getCode() { return code; }
    public void setCode(long code) { this.code = code; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public java.math.BigDecimal getEstimatedCost() { return estimatedCost; }
    public void setEstimatedCost(java.math.BigDecimal estimatedCost) { this.estimatedCost = estimatedCost; }

    public boolean getRequiresRegularization() { return requiresRegularization; }
    public void setRequiresRegularization(boolean requiresRegularization) { this.requiresRegularization = requiresRegularization; }
}
