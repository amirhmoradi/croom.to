import { describe, expect, test } from "bun:test";
import { displayTitle, frenchSpaces } from "./typography";

describe("French typography", () => {
  test("a non-breaking space before : ; ? ! and inside guillemets", () => {
    expect(frenchSpaces("Croom ou Zoom Rooms : quel système ?")).toBe("Croom ou Zoom Rooms : quel système ?");
    expect(frenchSpaces("une salle « libre » !")).toBe("une salle « libre » !");
    // No space before: nothing to change (an address, a time, English).
    expect(frenchSpaces("https://croom.to 10:30")).toBe("https://croom.to 10:30");
  });

  test("other languages stay as they are", () => {
    expect(displayTitle("en", "Croom or Zoom Rooms: which ?")).toBe("Croom or Zoom Rooms: which ?");
    expect(displayTitle("fr", "A : b")).toBe("A : b");
  });
});
