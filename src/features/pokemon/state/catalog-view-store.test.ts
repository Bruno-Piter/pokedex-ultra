import { beforeEach, describe, expect, it } from "vitest";
import { catalogScroll, resetCatalogFilters, setCatalogFilters } from "./catalog-view-store";

describe("scroll position of the lists", () => {
  beforeEach(() => {
    resetCatalogFilters({ everything: true });
    catalogScroll.all.save(5000);
    catalogScroll.favorites.save(300);
  });

  it("survives going to the favorites and back", () => {
    setCatalogFilters({ favorites: true });
    expect(catalogScroll.favorites.get()).toBe(300);
    setCatalogFilters({ favorites: false });
    expect(catalogScroll.all.get()).toBe(5000);
  });

  it("starts over when the results change", () => {
    setCatalogFilters({ search: "char" });
    expect([catalogScroll.all.get(), catalogScroll.favorites.get()]).toEqual([0, 0]);
  });
});
