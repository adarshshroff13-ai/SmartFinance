const pool = require("./db");

async function checkColumns() {
    try {
        const result = await pool.query(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'transactions' ORDER BY ordinal_position"
        );

        console.table(result.rows);
    } catch (error) {
        console.error(error);
    } finally {
        await pool.end();
    }
}

checkColumns();