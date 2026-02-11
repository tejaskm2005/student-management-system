const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    id: { type: String, required: true, unique: true },
    class: { type: String, required: true },
    section: { type: String, required: true },
    attendance: { type: String, required: true },
    fees: { type: String, enum: ['Paid', 'Pending'], required: true }
});

module.exports = mongoose.model('Student', StudentSchema);