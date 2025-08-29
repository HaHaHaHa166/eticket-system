const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(express.static('public'));

//Events > Venues > Shows
const events = {
    "Avengers: Secret Wars": {
        "Bukit Bintang": [
            { datetime: "2025-08-29 12:00", price: 25 },
            { datetime: "2025-09-01 15:00", price: 25 },
            { datetime: "2025-09-01 18:00", price: 30 }
        ],
        "KLCC": [
            { datetime: "2025-09-01 12:00", price: 30 },
            { datetime: "2025-09-01 15:00", price: 30 },
            { datetime: "2025-09-01 18:00", price: 35 }
        ]
    },
    "Inside Out 3": {
        "Mid Valley": [
            { datetime: "2025-09-01 12:00", price: 20 },
            { datetime: "2025-09-01 15:00", price: 20 },
            { datetime: "2025-09-01 18:00", price: 25 }
        ]
    }
};

let tickets = [];
let currentId = 1;

app.get('/events', (req, res) => {
    res.json(events);
});

app.get('/tickets', (req, res) => {
    res.json(tickets);
});

//Book ticket
app.post('/tickets', (req, res) => {
    const { name, event, venue, datetime, price, seat, quantity, total, isVIP } = req.body;

    //Prevent double booking of same seat
    const taken = tickets.find(
        t => t.event === event && t.venue === venue && t.datetime === datetime && t.seat === seat
    );
    if (taken) {
        return res.status(400).json({ error: "Seat already taken!" });
    }

    //VIP rule
    const showTime = new Date(datetime);
    const now = new Date();
    const vipStart = new Date(showTime.getTime() - 24 * 60 * 60 * 1000);

    if (!isVIP && now < vipStart) {
        return res.status(403).json({ error: "Booking not open yet. VIPs can book 24h earlier." });
    }

    const ticket = {
        id: currentId++,
        name, event, venue, datetime, price, seat, quantity, total, isVIP
    };

    tickets.push(ticket);
    res.json(ticket);
});

//Cancel ticket
app.delete('/tickets/:id', (req, res) => {
    const ticketId = parseInt(req.params.id);
    const index = tickets.findIndex(t => t.id === ticketId);
    if (index === -1) {
        return res.status(404).json({ error: "Ticket not found" });
    }

    const canceled = tickets.splice(index, 1)[0];
    res.json({ message: "Ticket canceled", canceled });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});
