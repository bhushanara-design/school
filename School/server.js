
require('dotenv').config();

const express = require('express');
const path = require('path');
const { google } = require('googleapis');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Google Sheets Authentication
const auth = new google.auth.GoogleAuth({
    keyFile: path.join(
        __dirname,
        process.env.GOOGLE_APPLICATION_CREDENTIALS
    ),
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
});

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;

async function getSheets() {
    const client = await auth.getClient();
    return google.sheets({ version: 'v4', auth: client });
}

// Location Data
async function getSheetData() {
    const sheets = await getSheets();

    const response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Bihar_Location_Data!A:D'
    });

    return response.data.values || [];
}

// District API
app.get('/api/districts', async (req, res) => {
    try {
        const rows = await getSheetData();

        const districts = [...new Set(
            rows.slice(1).map(row => row[1]).filter(Boolean)
        )];

        res.json(districts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'District data load nahi hua' });
    }
});

// Block API
app.get('/api/blocks', async (req, res) => {
    try {
        const rows = await getSheetData();
        const district = req.query.district;

        const blocks = [...new Set(
            rows.slice(1)
                .filter(row => row[1] === district)
                .map(row => row[2])
                .filter(Boolean)
        )];

        res.json(blocks);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Block data load nahi hua' });
    }
});

// Panchayat API
app.get('/api/panchayats', async (req, res) => {
    try {
        const rows = await getSheetData();
        const { district, block } = req.query;

        const panchayats = [...new Set(
            rows.slice(1)
                .filter(row => row[1] === district && row[2] === block)
                .map(row => row[3])
                .filter(Boolean)
        )];

        res.json(panchayats);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Panchayat data load nahi hua' });
    }
});

// Student Registration API
app.post('/register', async (req, res) => {
    try {
        const {
            name,
            fatherName,
            gender,
            dob,
            mobile,
            district,
            block,
            panchayat,
            address
        } = req.body;

        if (!name || !fatherName || !gender || !dob ||
            !mobile || !district || !block || !panchayat || !address) {
            return res.status(400).send('Kripya sabhi details bharein.');
        }

        const sheets = await getSheets();

        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Registrations!A:J',
            valueInputOption: 'USER_ENTERED',
            insertDataOption: 'INSERT_ROWS',
            requestBody: {
                values: [[
                    new Date().toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata'
                    }),
                    name,
                    fatherName,
                    gender,
                    dob,
                    mobile,
                    district,
                    block,
                    panchayat,
                    address
                ]]
            }
        });

       res.json({
    success: true,
    message: 'Student Registered Successfully!'
});
    } catch (error) {
        console.error('Registration Error:', error);
       res.status(500).json({
    success: false,
    message: 'Registration save nahi hua. Dobara koshish karein.'
});
    }
});

// Test API
app.get('/test', (req, res) => {
    res.send('Bihar Registration Server is Working!');
});
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
