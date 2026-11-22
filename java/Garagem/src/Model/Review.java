package Model;

public class Review {
    private long code;
    private int stars;
    private String description;
    private long enthusiastCode;
    private long workshopCode;

    public Review(long code, int stars, String description, long enthusiastCode, long workshopCode) {
        this.code = code;
        this.stars = stars;
        this.description = description;
        this.enthusiastCode = enthusiastCode;
        this.workshopCode = workshopCode;
    }

    public long getCode() { return code; }
    public void setCode(long code) { this.code = code; }

    public int getStars() { return stars; }
    public void setStars(int stars) { this.stars = stars; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public long getEnthusiastCode() { return enthusiastCode; }
    public void setEnthusiastCode(long enthusiastCode) { this.enthusiastCode = enthusiastCode; }

    public long getWorkshopCode() { return workshopCode; }
    public void setWorkshopCode(long workshopCode) { this.workshopCode = workshopCode; }
}
