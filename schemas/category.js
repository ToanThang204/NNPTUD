let mongoose = require('mongoose');

let categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Category name is required"],
        unique: true,
        trim: true,
        maxlength: [50, "Category name cannot exceed 50 characters"]
    },
    isDelete: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true  
});

categorySchema.pre(/^find/, function(next) {
    this.find({ isDelete: { $ne: true } });
    next();
});

categorySchema.methods.softDelete = function() {
    this.isDelete = true;
    return this.save();
};

categorySchema.statics.findByName = function(name) {
    return this.find({ 
        name: new RegExp(name, 'i'),
        isDelete: { $ne: true }
    });
};

module.exports = mongoose.model('Category', categorySchema);