import { EMPTY_FORM, characterRow, canEditInForm, ConvertCharToForm, type CharacterData } from "./character-form";

// a filled in admin form with extra spaces to check they get trimmed
const form = {
    ...EMPTY_FORM,
    name: "  Goku  ",
    title: " Saiyan Raised on Earth ",
    characterClass: "super",
    type: "str",
    leaderSkill: "Raises ATK",
    hp55: "10000", atk55: "11000", def55: "5000",
    hpRainbow: "12000", atkRainbow: "13000", defRainbow: "6000",
    superName: "Kamehameha",
    superDescription: "Causes huge damage"
};

// a character as the api returns it, with a 12 ki and 18 ki super and a passive
const character: CharacterData = {
    id: 1000000001,
    name: "Goku",
    title: "Saiyan Raised on Earth",
    leaderSkill: "Raises ATK",
    supers: [
        { style: "Normal", kiNeeded: 12, name: "Kamehameha", description: "Causes huge damage" },
        { style: "Hyper", kiNeeded: 18, name: "Super Kamehameha", description: "Causes colossal damage" }
    ],
    passive: { name: "Warrior's Pride", description: "Raises ATK" },
    stats: {
        fiftyFive: { hp: 10000, atk: 11000, def: 5000 },
        rainbow: { hp: 12000, atk: 13000, def: 6000 }
    },
    class: "super",
    type: "str",
    openAt: "2026-12-01"
};

/**
 * Tests for the character form helpers: UT-32 and UT-33 turning the form into a database row,
 * UT-34 which characters can be edited in the form, UT-35 loading a character into the form
 */
describe("Character Form Helper Testing", () => {

    test("UT-32: a form becomes a database row with trimmed text and number stats", () => {
        const row = characterRow(form);

        expect(row.name).toBe("Goku");
        expect(row.title).toBe("Saiyan Raised on Earth");
        expect(row.hp_55).toBe(10000);
        expect(row.atk_rainbow).toBe(13000);
        expect(row.supers).toEqual([
            { style: "Normal", kiNeeded: 12, name: "Kamehameha", description: "Causes huge damage" }
        ]);
        expect(row.passive_name).toBeNull();
        expect(row.passive_description).toBeNull();
    });

    test("UT-33: an 18 Ki super is added to the row when the form has one", () => {
        const row = characterRow({ ...form, hasUltra: true, ultraName: "Super Kamehameha", ultraDescription: "Causes colossal damage" });

        expect(row.supers).toHaveLength(2);
        expect(row.supers[1]).toEqual({ style: "Hyper", kiNeeded: 18, name: "Super Kamehameha", description: "Causes colossal damage" });
    });

    test("UT-34: only characters with a 12 Ki super and an optional 18 Ki super can be edited", () => {
        const [normal, ultra] = character.supers;

        expect(canEditInForm({ ...character, supers: [normal] })).toBe(true);
        expect(canEditInForm({ ...character, supers: [normal, ultra] })).toBe(true);
        expect(canEditInForm({ ...character, supers: [] })).toBe(false);
        expect(canEditInForm({ ...character, supers: [normal, ultra, ultra] })).toBe(false);
        expect(canEditInForm({ ...character, supers: [ultra] })).toBe(false);
        expect(canEditInForm({ ...character, supers: [normal, normal] })).toBe(false);
    });

    test("UT-35.1: a saved character loads back into the form correctly", () => {
        const values = ConvertCharToForm(character);

        expect(values.name).toBe("Goku");
        expect(values.hp55).toBe("10000");
        expect(values.defRainbow).toBe("6000");
        expect(values.superName).toBe("Kamehameha");
        expect(values.hasUltra).toBe(true);
        expect(values.ultraName).toBe("Super Kamehameha");
        expect(values.passiveName).toBe("Warrior's Pride");
    });

    test("UT-35.2: a character without an 18 Ki super or passive loads empty fields", () => {
        const values = ConvertCharToForm({ ...character, supers: [character.supers[0]], passive: null });

        expect(values.hasUltra).toBe(false);
        expect(values.ultraName).toBe("");
        expect(values.passiveName).toBe("");
    });
});