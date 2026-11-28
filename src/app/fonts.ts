import { Golos_Text } from "next/font/google";

/** Та же гарнитура, что на витрине (docs/design-references.md в репозитории витрины). */
export const golos = Golos_Text({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-golos",
  display: "swap",
});

export const fontVars = golos.variable;
