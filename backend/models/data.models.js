const mongoose = require("mongoose")


const DashboardSchema = new mongoose.Schema({
    categoryFilter: { type: String, required: true },
    branchFilter: { type: String, required: true },
    supplierFilter: { type: String, required: true },
    articleNoFilter: { type: String, required: true },
    netSIsQty: { type: Number, required: true },
    netAmount: { type: Number, required: true },
    netSlsCost: { type: Number, required: true }
}, { timestamps: true });

// Optional indexes for fast aggregation/filtering
DashboardSchema.index({ branchFilter: 1 });
DashboardSchema.index({ supplierFilter: 1 });
DashboardSchema.index({ categoryFilter: 1 });
DashboardSchema.index({ articleNoFilter: 1 });

module.exports = mongoose.model('Dashboard', DashboardSchema);
