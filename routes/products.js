var express = require('express');
var router = express.Router();
let productModel = require('../schemas/product')



router.get('/', async function(req, res, next) {
  let products = await productModel.find({ isDelete: { $ne: true } })
  res.send({
    success: true,
    data:products
  });
});
router.get('/:id', async function(req, res, next) {
  try {
    let item = await productModel.findOne({ 
      _id: req.params.id, 
      isDelete: { $ne: true } 
    });
    
    if (!item) {
      return res.status(404).send({
        success: false,
        message: "Product not found or has been deleted"
      });
    }
    
    res.send({
      success: true,
      data:item
    });
  } catch (error) {
    res.status(404).send({
      success: false,
      data:error
    })
  }
});
router.post('/', async function(req,res,next){
  try {
    let newItem = new productModel({
      name: req.body.name,
      price:req.body.price,
      description:req.body.description,
      category:req.body.category
    })
    await newItem.save()
    res.send({
      success: true,
      data:newItem
    })
  } catch (error) {
    res.status(404).send({
      success: false,
      data:error
    })
  }
})
router.put('/:id', async function(req,res,next){
  let updatedItem = await productModel.findByIdAndUpdate(
    req.params.id,
    {
      name:req.body.name,
      price:req.body.price,
      description:req.body.description,
      category:req.body.category
    },{
      new:true
    }
  )
  res.send({
      success: true,
      data:updatedItem
    })

  // let item = await productModel.findById(req.params.id);
  // item.name = req.body.name?req.body.name:item.name;
  // item.price = req.body.price?req.body.price:item.price;
  // item.description = req.body.description?req.body.description:item.description;
  // item.category = req.body.category?req.body.category:item.category;
  // await item.save();
  // res.send({
  //   success: true,
  //   data:item
  // })  
})

router.delete('/:id', async function(req, res, next) {
  try {
    let deletedItem = await productModel.findByIdAndUpdate(
      req.params.id,
      { isDelete: true },
      { new: true }
    );
    
    if (!deletedItem) {
      return res.status(404).send({
        success: false,
        message: "Product not found"
      });
    }
    
    res.send({
      success: true,
      message: "Product deleted successfully",
      data: deletedItem
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error deleting product",
      data: error.message
    });
  }
})

router.get('/deleted/all', async function(req, res, next) {
  try {
    let deletedProducts = await productModel.find({ isDelete: true });
    res.send({
      success: true,
      count: deletedProducts.length,
      data: deletedProducts
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error fetching deleted products",
      data: error.message
    });
  }
})

router.patch('/:id/restore', async function(req, res, next) {
  try {
    let restoredItem = await productModel.findByIdAndUpdate(
      req.params.id,
      { isDelete: false },
      { new: true }
    );
    
    if (!restoredItem) {
      return res.status(404).send({
        success: false,
        message: "Product not found"
      });
    }
    
    res.send({
      success: true,
      message: "Product restored successfully",
      data: restoredItem
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error restoring product",
      data: error.message
    });
  }
})

router.post('/seed', async function(req, res, next) {
  try {
    const existingProducts = await productModel.find({});
    if (existingProducts.length > 0) {
      return res.send({
        success: true,
        message: "Sample data already exists",
        count: existingProducts.length,
        data: existingProducts
      });
    }

    const sampleProducts = [
      {
        name: "iPhone 15 Pro",
        price: 1200,
        description: "Latest Apple smartphone with advanced features",
        category: "Electronics"
      },
      {
        name: "Samsung Galaxy S24",
        price: 1000,
        description: "Premium Android smartphone",
        category: "Electronics"
      },
      {
        name: "MacBook Air M2",
        price: 1500,
        description: "Lightweight laptop with Apple M2 chip",
        category: "Computers"
      },
      {
        name: "Nike Air Max",
        price: 120,
        description: "Comfortable running shoes",
        category: "Fashion"
      },
      {
        name: "Coffee Maker",
        price: 80,
        description: "Automatic drip coffee maker",
        category: "Home & Kitchen"
      }
    ];

    const createdProducts = await productModel.insertMany(sampleProducts);

    res.send({
      success: true,
      message: "Sample data created successfully",
      count: createdProducts.length,
      data: createdProducts
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error creating sample data",
      data: error.message
    });
  }
})

module.exports = router;
