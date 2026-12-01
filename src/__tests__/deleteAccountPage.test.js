const express = require('express');
const request = require('supertest');
const deleteAccountPageRoutes = require('../routes/deleteAccountPage');

describe('Public Delete Account Page', () => {
    const app = express();
    app.use('/', deleteAccountPageRoutes);

    test('GET /delete-account serves Play Store compliant HTML page', async () => {
        const res = await request(app).get('/delete-account');
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/text\/html/);
        expect(res.text).toContain('Srivishva jewellers');
        expect(res.text).toContain('Account &amp; Data Deletion');
        expect(res.text).toContain('/delete-account.js');
    });

    test('GET /delete-account.js serves client script', async () => {
        const res = await request(app).get('/delete-account.js');
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/javascript/);
        expect(res.text).toContain('/api/users/account');
    });

    test('GET /delete-account.css serves stylesheet', async () => {
        const res = await request(app).get('/delete-account.css');
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/text\/css/);
    });
});
