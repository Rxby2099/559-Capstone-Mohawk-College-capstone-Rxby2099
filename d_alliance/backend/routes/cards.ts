import { Router, Request } from 'express';
import dokkanDb from '../lib/dokkan-db';
import { getCustomChars, type CustomCharacter } from '../lib/custom-characters.ts';

const cardRouter = Router();

const PAGE_SIZE = 100;
const MAX_IDS = 50;
const RECENT_COUNT = 20;

/**
 * Conditions in place to make sure only playable cards are displayed, due to 
 * the fact that the global db contains characters that would otherwise be used for 
 * upgrades, or boss characters which all wouldnt be able to be used on teams, as well as
 * any duplicate versions of the same character
 */
const PLAYABLE_FILTER =`
    cards.leader_skill_set_id IS NOT NULL
    AND cards.open_at <= datetime('now')
    AND cards.id < 7000000
    AND cards.is_selling_only = 0
    AND cards.element IN (10,11,12,13,14,20,21,22,23,24)
    AND cards.hp_max > 1000
    AND cards.atk_max < 20000
    AND cards.id = (SELECT MAX(c2.id) FROM cards c2
                    WHERE c2.leader_skill_set_id = cards.leader_skill_set_id)
    AND NOT EXISTS (SELECT 1 FROM card_awakening_routes r
                    WHERE r.card_id = cards.id
                    AND r.type IN ('CardAwakeningRoute::Zet', 'CardAwakeningRoute::Dokkan'))
`;

// Does the join to grab the card's name and title
const FROM_CARDS = 'FROM cards JOIN leader_skill_sets ls ON ls.id = cards.leader_skill_set_id';

// a dictionary of the types and their associated number in the db
const TYPE_DIGIT: Record<string, number> = {agl: 0, teq: 1, int: 2, str: 3, phy: 4};

// a dictionary of the classes and their associated number in the db
const CLASS_DIGIT: Record<string, number> = {super: 1, extreme: 2}

const SORTS: Record<string, string> = {
    newest: 'open_at DESC, id DESC',
    oldest: 'open_at ASC, id ASC',
    alpha: 'name COLLATE NOCASE ASC, id ASC',
    alphaBack: 'name COLLATE NOCASE DESC, id DESC',
};

const CUSTOM_CTE = `
WITH custom AS (
    SELECT
        json_extract(value, '$.id') AS id,
        json_extract(value, '$.name') AS name,
        json_extract(value, '$.title') AS title,
        json_extract(value, '$.open_at') AS open_at,
        json_extract(value, '$.element') AS element
    FROM json_each(?)
)`;

function toCustomRow(c: CustomCharacter){
    return{
        id: c.id,
        name: c.name,
        title: c.title,
        open_at: new Date(c.open_at).toISOString().slice(0, 19).replace('T', ' '),
        element: CLASS_DIGIT[c.class] * 10 + TYPE_DIGIT[c.type]
    };
}



/**
 * A check through the dictionaries of type and class to see if the dictionary contains the key we enter.
 * @param obj - dictionary we are checking (class or type)
 * @param key - key we're checking the dictionary for
 * @returns returns true or false depending on if the item is in the dictionary
 */
const has = (obj: object, key: string) => Object.keys(obj).includes(key);


/**
 * Reads a param like "teq, agl, phy" into a list of known vals. returns undefined if the param wasnt sent and has an empty list if it was sent with nothing valid / found no matches
 * @param value - the string being checked
 * @param allowed - the dictionary being checked through to verify if the value exists within it
 * @returns a number array with the digit values for the filter types, or undefined if the value is not of type string
 */
function parseList(value: unknown, allowed: Record<string, number>): number[] | undefined{
    if(typeof value !== 'string') return undefined;
    return value.split(',')
    .map(v => v.trim().toLowerCase())
    .filter(v => has(allowed, v))
    .map(v => allowed[v]);
};

function buildFilters(query: Request['query']){
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    const customConditions: string[] = [];
    const customParams: (string | number)[] = [];
    // Search matches to either card OR title, and will still recognize
    // chars like % and _ as literal text rather than as the SQL special chars.
    const search = typeof query.search === 'string' ? query.search.trim() : '';

    if(search){
        const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
        conditions.push(`(cards.name LIKE ? ESCAPE '\\' OR ls.name LIKE ? ESCAPE '\\')`);
        params.push(pattern, pattern);

        customConditions.push(`(name LIKE ? ESCAPE '\\' OR title LIKE ? ESCAPE '\\')`);
        customParams.push(pattern, pattern);
    }

    const classes = parseList(query.classes, CLASS_DIGIT);
    const types = parseList(query.types, TYPE_DIGIT);

    if(classes || types){
        const classDigits = classes ?? Object.values(CLASS_DIGIT);
        const typeDigits = types ?? Object.values(TYPE_DIGIT);
        const elements = classDigits.flatMap(c => typeDigits.map(t => c * 10 + t));

        if(elements.length === 0){
            conditions.push('0 = 1');
            customConditions.push('0 = 1');
        }
        else{
            conditions.push(`cards.element IN (${elements.map(() => '?').join(',')})`);
            customConditions.push(`element IN (${elements.map(() => '?').join(',')})`);
            customParams.push(...elements);
        }

        params.push(...elements);
    }

    const categoryId = parseInt(query.category as string, 10);
    if(Number.isInteger(categoryId) && categoryId > 0){
        conditions.push(`EXISTS (SELECT 1 FROM card_card_categories cc
            WHERE cc.card_id = cards.id AND cc.card_category_id = ?)`);

        params.push(categoryId);

        customConditions.push('0 = 1');
    }

    return { where: conditions.length ? ` AND ${conditions.join(' AND ')}` : '', params,
            customWhere: customConditions.length ? ` AND ${customConditions.join(' AND ')}`: '',
            customParams
    };
}

function parseIds(value: unknown): number[] {
    if(typeof value !== 'string') return [];
    const ids = value.split(',').map(v => Number(v.trim()))
        .filter(n => Number.isInteger(n) && n > 0);
    return [...new Set(ids)].slice(0,MAX_IDS);

}

/**
 * Grabs one page of 100 playable cards from newest to oldest. The frontend
 * requests the next or previous page.
 */
cardRouter.get('/', async (req, resp) => {
    // converts query param into an int to validate the page number
    const requested = parseInt(req.query.page as string, 10);
    const page = Number.isInteger(requested) && requested > 0 ? requested : 1;
    const { where, params, customWhere, customParams } = buildFilters(req.query);

    const sortKey = typeof req.query.sort === 'string' ? req.query.sort: '';
    const orderBy = has(SORTS, sortKey) ? SORTS[sortKey] : SORTS.newest;

    const customChars = await getCustomChars();
    const customJson = JSON.stringify(customChars.map(toCustomRow));

    const combined = `
    SELECT cards.id AS id, cards.name AS name, ls.name AS title, cards.open_at AS open_at
    ${FROM_CARDS}
    WHERE ${PLAYABLE_FILTER}${where}
        AND cards.id NOT IN (SELECT id FROM custom)
    UNION ALL
    SELECT id, name, title, open_at FROM custom WHERE 1 = 1${customWhere}`;

    const allParams = [customJson, ...params, ...customParams];
    // counts every matching card to find out how many pages exist
    const { total } = dokkanDb
        .prepare(`${CUSTOM_CTE} SELECT COUNT(*) AS total FROM (${combined})`)
        .get(...allParams) as { total: number}; 

    // Round up so that the last page still shows cards even if there isnt 100
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

    // Select statement to grab the id, name, and title from each card, specifigically 
    // ones with valid leader skills (has a leader skill) offsetting by 100 on each next click
    const data = dokkanDb.prepare(`
        ${CUSTOM_CTE}
        SELECT id, name, title FROM (${combined})
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?`).all(...allParams, PAGE_SIZE, (page - 1) * PAGE_SIZE);
    
    resp.json({ data, page, pageSize: PAGE_SIZE, total, totalPages })
});

cardRouter.get('/categories', (_req, res) =>{
    const categories = dokkanDb.prepare(`
        SELECT id, name FROM card_categories
        WHERE open_at <= datetime('now') 
        ORDER BY name COLLATE NOCASE`).all();

    res.json(categories);
});

cardRouter.get('/by-ids', async (req, resp) => {
    const ids = parseIds(req.query.ids);

    if(ids.length === 0){
        return resp.json([]);
    }

    const data = dokkanDb.prepare(`
        SELECT
            cards.id,
            cards.name,
            ls.name AS title
        ${FROM_CARDS}
        WHERE cards.id IN (${ids.map(() => '?').join(',')})`).all(...ids) as{
            id: number; name: string; title: string }[];
    
        const results: { id: number; name: string; title: string}[] = [];
        const customIds = new Set<number>();

        const customChars = await getCustomChars();
        for(const char of customChars){
            if(ids.includes(char.id)){
                results.push({id: char.id, name: char.name, title: char.title});
                customIds.add(char.id);
            }
        }

        for(const card of data){
            if(!customIds.has(card.id)){
                results.push(card);
            }
        }

        resp.json(results);
        
});


cardRouter.get('/recent', async (_req, resp) => {
    const customChars = await getCustomChars();
    const customJson = JSON.stringify(customChars.map(toCustomRow));

    const data = dokkanDb.prepare(`
        ${CUSTOM_CTE}
        SELECT id, name, title FROM (
            SELECT cards.id AS id, cards.name AS name, ls.name AS title, cards.open_at AS open_at
            ${FROM_CARDS}
            WHERE ${PLAYABLE_FILTER}
                AND cards.id NOT IN (SELECT id FROM custom)
            UNION ALL
            SELECT id, name, title, open_at FROM custom)
        ORDER BY ${SORTS.newest}
        LIMIT ?`).all(customJson, RECENT_COUNT);

    resp.json(data);
});

export default cardRouter;