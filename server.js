const express = require('express');
const bodyParser = require('body-parser');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(express.static('public'));

// In-memory tickets
let tickets = [];
let currentId = 1;

// ✅ Fixed destination data
const destinations = {
  "Kuala Lumpur → Penang": [
    { datetime: "2025-09-01 08:00", price: 50 },
    { datetime: "2025-09-01 12:00", price: 55 },
    { datetime: "2025-09-01 18:00", price: 60 }
  ],
  "Kuala Lumpur → Johor Bahru": [
    { datetime: "2025-09-02 09:00", price: 45 },
    { datetime: "2025-09-02 15:00", price: 50 }
  ],
  "Kuala Lumpur → Ipoh": [
    { datetime: "2025-09-03 07:30", price: 30 },
    { datetime: "2025-09-03 14:00", price: 35 }
  ]
};

// ✅ Endpoint to get destinations
app.get('/destinations', (req, res) => {
  res.json(destinations);
});

// ✅ Get all tickets
app.get('/tickets', (req, res) => {
  res.json(tickets);
});

// ✅ Book a ticket
app.post('/tickets', (req, res) => {
  const { name, destination, datetime, price, seat } = req.body;

  // Check if seat is already booked
  const taken = tickets.find(t => t.destination === destination && t.datetime === datetime && t.seat === seat);
  if (taken) {
    return res.status(400).json({ error: "Seat already taken!" });
  }

  const ticket = { id: currentId++, name, destination, datetime, price, seat };

  tickets.push(ticket);
  res.json(ticket);
});

// ✅ Download ticket as PDF
app.get('/tickets/:id/download', (req, res) => {
  const ticket = tickets.find(t => t.id == req.params.id);
  if (!ticket) return res.status(404).send('Ticket not found');

  const doc = new PDFDocument();
  const filePath = `ticket_${ticket.id}.pdf`;
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  doc.fontSize(20).text("E-Ticket", { align: "center" });
  doc.moveDown();
  doc.fontSize(14).text(`Ticket ID: ${ticket.id}`);
  doc.text(`Name: ${ticket.name}`);
  doc.text(`Destination: ${ticket.destination}`);
  doc.text(`Date & Time: ${ticket.datetime}`);
  doc.text(`Price: RM ${ticket.price}`);
  doc.text(`Seat: ${ticket.seat}`);
  doc.end();

  // ✅ Listen to stream instead of doc
  stream.on('finish', () => {
    res.download(filePath, () => {
      fs.unlinkSync(filePath); // delete after sending
    });
  });
});


app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
