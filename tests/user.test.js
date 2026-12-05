
const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("POST /users Integration Test", () => {

    const testUser = {
        name: "Test User",
        email: `test_${Date.now()}@example.com`,
        password: "test12345"
    };

    beforeAll(async () => {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
    });

    afterEach(async () => {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [testUser.email]
        );
    });

    afterAll(async () => {
        await pool.end();
    });

    test("should successfully register and store a user", async () => {

        // Send POST request
        const response = await request(app)
            .post("/users")
            .send(testUser);

        // Check API response
        expect(response.statusCode).toBe(201);

        expect(response.body.message)
            .toBe("User registered successfully");

        expect(response.body.user.name)
            .toBe(testUser.name);

        expect(response.body.user.email)
            .toBe(testUser.email);

        // Verify user exists in PostgreSQL
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [testUser.email]
        );

        expect(result.rows.length).toBe(1);

        expect(result.rows[0].name)
            .toBe(testUser.name);

        expect(result.rows[0].password)
            .not.toBe(testUser.password);
    });

});
