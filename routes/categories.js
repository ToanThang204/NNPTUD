var express = require('express');
var router = express.Router();
let categoryModel = require('../schemas/category');

router.get('/', async function(req, res, next) {
    try {
        let categories = await categoryModel.find({});
        res.send({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error fetching categories",
            error: error.message
        });
    }
});

router.get('/:id', async function(req, res, next) {
    try {
        let category = await categoryModel.findById(req.params.id);
        
        if (!category) {
            return res.status(404).send({
                success: false,
                message: "Category not found or has been deleted"
            });
        }
        
        res.send({
            success: true,
            data: category
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).send({
                success: false,
                message: "Invalid category ID format"
            });
        }
        
        res.status(500).send({
            success: false,
            message: "Error fetching category",
            error: error.message
        });
    }
});

router.post('/', async function(req, res, next) {
    try {
        let newCategory = new categoryModel({
            name: req.body.name
        });
        
        await newCategory.save();
        
        res.status(201).send({
            success: true,
            message: "Category created successfully",
            data: newCategory
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).send({
                success: false,
                message: "Validation Error",
                errors: errors
            });
        }
        
        if (error.code === 11000) {
            return res.status(400).send({
                success: false,
                message: "Category name already exists"
            });
        }
        
        res.status(500).send({
            success: false,
            message: "Error creating category",
            error: error.message
        });
    }
});

router.put('/:id', async function(req, res, next) {
    try {
        let updatedCategory = await categoryModel.findByIdAndUpdate(
            req.params.id,
            { name: req.body.name },
            { 
                new: true,
                runValidators: true
            }
        );
        
        if (!updatedCategory) {
            return res.status(404).send({
                success: false,
                message: "Category not found"
            });
        }
        
        res.send({
            success: true,
            message: "Category updated successfully",
            data: updatedCategory
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).send({
                success: false,
                message: "Validation Error",
                errors: errors
            });
        }
        
        if (error.code === 11000) {
            return res.status(400).send({
                success: false,
                message: "Category name already exists"
            });
        }
        
        if (error.name === 'CastError') {
            return res.status(400).send({
                success: false,
                message: "Invalid category ID format"
            });
        }
        
        res.status(500).send({
            success: false,
            message: "Error updating category",
            error: error.message
        });
    }
});

router.delete('/:id', async function(req, res, next) {
    try {
        let deletedCategory = await categoryModel.findByIdAndUpdate(
            req.params.id,
            { isDelete: true },
            { new: true }
        );
        
        if (!deletedCategory) {
            return res.status(404).send({
                success: false,
                message: "Category not found"
            });
        }
        
        res.send({
            success: true,
            message: "Category deleted successfully",
            data: deletedCategory
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).send({
                success: false,
                message: "Invalid category ID format"
            });
        }
        
        res.status(500).send({
            success: false,
            message: "Error deleting category",
            error: error.message
        });
    }
});

router.get('/deleted/all', async function(req, res, next) {
    try {
        let deletedCategories = await categoryModel.find({ isDelete: true });
        res.send({
            success: true,
            count: deletedCategories.length,
            data: deletedCategories
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error fetching deleted categories",
            error: error.message
        });
    }
});

router.patch('/:id/restore', async function(req, res, next) {
    try {
        let restoredCategory = await categoryModel.findByIdAndUpdate(
            req.params.id,
            { isDelete: false },
            { new: true }
        );
        
        if (!restoredCategory) {
            return res.status(404).send({
                success: false,
                message: "Category not found"
            });
        }
        
        res.send({
            success: true,
            message: "Category restored successfully",
            data: restoredCategory
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).send({
                success: false,
                message: "Invalid category ID format"
            });
        }
        
        res.status(500).send({
            success: false,
            message: "Error restoring category",
            error: error.message
        });
    }
});

router.get('/search/:name', async function(req, res, next) {
    try {
        let categories = await categoryModel.findByName(req.params.name);
        res.send({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error searching categories",
            error: error.message
        });
    }
});

router.post('/seed', async function(req, res, next) {
    try {
        const existingCategories = await categoryModel.find({});
        if (existingCategories.length > 0) {
            return res.send({
                success: true,
                message: "Sample categories already exist",
                count: existingCategories.length,
                data: existingCategories
            });
        }

        const sampleCategories = [
            { name: "Electronics" },
            { name: "Computers" },
            { name: "Fashion" },
            { name: "Home & Kitchen" },
            { name: "Sports & Outdoors" },
            { name: "Books" },
            { name: "Health & Beauty" },
            { name: "Automotive" }
        ];

        const createdCategories = await categoryModel.insertMany(sampleCategories);

        res.send({
            success: true,
            message: "Sample categories created successfully",
            count: createdCategories.length,
            data: createdCategories
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error creating sample categories",
            error: error.message
        });
    }
});

module.exports = router;