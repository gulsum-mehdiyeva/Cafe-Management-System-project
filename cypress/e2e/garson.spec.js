describe("Aynı Masaya Birden Fazla Sipariş Ekleme", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("Aynı garson, aynı masaya iki farklı ürün ekleyebilmeli", () => {
    cy.visit("http://localhost:5174/");

    // Masa seçimi kontrolü
    cy.get('[data-cy="masa-sec"]')
      .find(".MuiSelect-select")
      .should("contain.text", "Masa 1");

    //Ana kategori seç
    cy.get('[data-cy="ana-kategori"]').click();
    cy.get("ul[role='listbox'] li").first().click();

    // ÜRÜN SELECT'İNİN GÖRÜNMESİNİ BEKLE
    cy.get('[data-cy="urun"]', { timeout: 8000 }).should("be.visible");

    // İlk ürünü seç ve ekle
    cy.get('[data-cy="urun"]').click();
    cy.get("ul[role='listbox'] li").contains("TL").first().click();
    cy.get('[data-cy="siparis-ekle"]').click();

    // Doğrulama
    cy.contains("Masa 1").should("be.visible");
    cy.get('[data-cy="siparis-sil"]').should("have.length", 1);

    // İkinci ürünü ekle
    cy.get('[data-cy="urun"]').click();
    cy.get("ul[role='listbox'] li").contains("TL").eq(1).click();
    cy.get('[data-cy="siparis-ekle"]').click();

    cy.get('[data-cy="siparis-sil"]').should("have.length", 2);
    cy.contains("Masa 1").should("have.length", 2);
  });
});