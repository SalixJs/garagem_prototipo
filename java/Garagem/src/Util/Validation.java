package Util;

import Model.*;
import java.math.BigDecimal;

public class Validation {
    public static String text(String value, String label, int max, boolean required) {
        String result = value == null ? "" : value.trim();
        if ((required && result.isEmpty()) || result.length() > max)
            throw new IllegalArgumentException(label + ": preencha corretamente (máximo " + max + " caracteres).");
        return result;
    }

    public static void id(long value) {
        if (value <= 0) throw new IllegalArgumentException("O código deve ser maior que zero.");
    }

    public static void user(User user) {
        user.setName(text(user.getName(), "Nome", 150, true));
        user.setEmail(text(user.getEmail(), "E-mail", 254, true));
        if (!user.getEmail().matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+"))
            throw new IllegalArgumentException("E-mail inválido.");
        user.setCity(text(user.getCity(), "Cidade", 100, false));
        if (user instanceof WorkshopOwner)
            text(((WorkshopOwner) user).getTelephone(), "Telefone", 20, false);
    }

    public static void workshop(Workshop w) {
        w.setTradeName(text(w.getTradeName(), "Nome fantasia", 150, true));
        w.setLegalName(text(w.getLegalName(), "Razão social", 150, true));
        w.setCnpj(text(w.getCnpj(), "CNPJ", 18, true).replaceAll("[./-]", ""));
        if (!validCnpj(w.getCnpj())) throw new IllegalArgumentException("CNPJ inválido.");
        w.setDescription(text(w.getDescription(), "Descrição", 10000, false));
        w.setPostalCode(text(w.getPostalCode(), "CEP", 9, true).replace("-", ""));
        if (!w.getPostalCode().matches("[0-9]{8}")) throw new IllegalArgumentException("CEP deve ter 8 dígitos.");
        w.setStreet(text(w.getStreet(), "Logradouro", 150, true));
        w.setAddressNumber(text(w.getAddressNumber(), "Número", 10, true));
        w.setComplement(text(w.getComplement(), "Complemento", 100, false));
        w.setNeighborhood(text(w.getNeighborhood(), "Bairro", 100, true));
        w.setCity(text(w.getCity(), "Cidade", 100, true));
        w.setStateCode(text(w.getStateCode(), "UF", 2, true).toUpperCase(java.util.Locale.ROOT));
        if (!java.util.Set.of("AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO").contains(w.getStateCode()))
            throw new IllegalArgumentException("UF inválida.");
        id(w.getOwnerCode());
    }

    // shortcut: CNPJ numérico do exercício; ampliar antes de aceitar inscrições alfanuméricas.
    public static boolean validCnpj(String value) {
        if (value == null || !value.matches("[0-9]{14}") || value.matches("([0-9])\\1{13}")) return false;
        for (int size = 12; size <= 13; size++) {
            int sum = 0, weight = size - 7;
            for (int i = 0; i < size; i++) {
                sum += (value.charAt(i) - '0') * weight;
                if (--weight < 2) weight = 9;
            }
            int digit = sum % 11 < 2 ? 0 : 11 - sum % 11;
            if (digit != value.charAt(size) - '0') return false;
        }
        return true;
    }

    public static void guide(Guide g) {
        g.setTitle(text(g.getTitle(), "Título", 150, true));
        g.setDescription(text(g.getDescription(), "Descrição", 10000, false));
        g.setCategory(text(g.getCategory(), "Categoria", 50, false));
        BigDecimal cost = g.getEstimatedCost();
        if (cost != null && (cost.signum() < 0 || cost.compareTo(new BigDecimal("9999999999.99")) > 0 || cost.stripTrailingZeros().scale() > 2))
            throw new IllegalArgumentException("Custo inválido: use valor positivo com até duas casas decimais.");
    }

    public static void review(Review r) {
        if (r.getStars() < 1 || r.getStars() > 5) throw new IllegalArgumentException("Estrelas: de 1 a 5.");
        r.setDescription(text(r.getDescription(), "Descrição", 10000, false));
        id(r.getEnthusiastCode());
        id(r.getWorkshopCode());
    }
}
