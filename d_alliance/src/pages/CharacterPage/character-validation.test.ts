import { EMPTY_FORM, validateCharacterForm } from "@/lib/character-form";

// a form that passes every check, each test changes one thing to break it
const validForm = {
    ...EMPTY_FORM,
    name: "Goku",
    title: "Saiyan Raised on Earth",
    leaderSkill: "Raises ATK and DEF",
    hp55: "10000", atk55: "10000", def55: "5000",
    hpRainbow: "12000", atkRainbow: "12000", defRainbow: "6000",
    superName: "Kamehameha",
    superDescription: "Causes huge damage to the enemy"
};

/**
 * Tests for the character form validation: UT-7 negative stats, UT-8 description length,
 * UT-14 to UT-17 the other required field rules
 */
describe("Character validation testing", () => {
    test("UT-7: a negative stat is rejected", () => {
        expect(validateCharacterForm({ ...validForm, atk55: "-5" }))
            .toBe("Stats must be whole numbers with up to 7 digits");
    });

    test("UT-8: a description over 2000 characters is rejected", () => {
        expect(validateCharacterForm({ ...validForm, passiveName: "Pride", passiveDescription: "a".repeat(2100) }))
            .toBe("Descriptions must be 2000 characters or less");
    });

    test("UT-14: a character without a name is rejected", () => {
        expect(validateCharacterForm({ ...validForm, name: "" })).toBe("Name is required");
    });

    test("UT-15: an 18 Ki super without a name is rejected", () => {
        expect(validateCharacterForm({ ...validForm, hasUltra: true, ultraName: "", ultraDescription: "Big attack" }))
            .toBe("The 18 Ki super attack needs a name and a description");
    });

    test("UT-16: a passive name without a description is rejected", () => {
        expect(validateCharacterForm({ ...validForm, passiveName: "Pride", passiveDescription: "" }))
            .toBe("The passive needs both a name and a description, or leave both empty");
    });

    test("UT-17: a fully valid character passes", () => {
        expect(validateCharacterForm(validForm)).toBe("");
    });

    test("UT-36: a character without a leader skill is rejected", () => {
        expect(validateCharacterForm({ ...validForm, leaderSkill: "" })).toBe("Leader skill is required");
    });
    
    test("UT-37: a character without a 12 Ki super attack is rejected", () => {
        expect(validateCharacterForm({ ...validForm, superName: "" }))
            .toBe("The 12 Ki super attack needs a name and a description");
    });
});