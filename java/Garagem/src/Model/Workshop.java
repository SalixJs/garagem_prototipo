package Model;

public class Workshop {
    private long code;
    private String tradeName;
    private String legalName;
    private String cnpj;
    private String description;
    private String postalCode;
    private String street;
    private String addressNumber;
    private String complement;
    private String neighborhood;
    private String city;
    private String stateCode;
    private long ownerCode;

    public Workshop(long code, String tradeName, String legalName, String cnpj, String description, String postalCode, String street, String addressNumber, String complement, String neighborhood, String city, String stateCode, long ownerCode) {
        this.code = code;
        this.tradeName = tradeName;
        this.legalName = legalName;
        this.cnpj = cnpj;
        this.description = description;
        this.postalCode = postalCode;
        this.street = street;
        this.addressNumber = addressNumber;
        this.complement = complement;
        this.neighborhood = neighborhood;
        this.city = city;
        this.stateCode = stateCode;
        this.ownerCode = ownerCode;
    }

    public long getCode() { return code; }
    public void setCode(long code) { this.code = code; }

    public String getTradeName() { return tradeName; }
    public void setTradeName(String tradeName) { this.tradeName = tradeName; }

    public String getLegalName() { return legalName; }
    public void setLegalName(String legalName) { this.legalName = legalName; }

    public String getCnpj() { return cnpj; }
    public void setCnpj(String cnpj) { this.cnpj = cnpj; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }

    public String getStreet() { return street; }
    public void setStreet(String street) { this.street = street; }

    public String getAddressNumber() { return addressNumber; }
    public void setAddressNumber(String addressNumber) { this.addressNumber = addressNumber; }

    public String getComplement() { return complement; }
    public void setComplement(String complement) { this.complement = complement; }

    public String getNeighborhood() { return neighborhood; }
    public void setNeighborhood(String neighborhood) { this.neighborhood = neighborhood; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getStateCode() { return stateCode; }
    public void setStateCode(String stateCode) { this.stateCode = stateCode; }

    public long getOwnerCode() { return ownerCode; }
    public void setOwnerCode(long ownerCode) { this.ownerCode = ownerCode; }
}
