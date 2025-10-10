var express = require('express');
var router = express.Router();
let Product = require('../schemas/products')
let { Response } = require('../utils/responseHandler')
let { Authentication, Authorization } = require('../utils/authHandler')

// view: USER, MOD, ADMIN
router.get('/', Authentication, Authorization('USER','MOD','ADMIN'), async function(req, res, next) {
  let items = await Product.find({isDeleted:false}).populate({path:'category', select:'name'})
  Response(res,200,true,items)
});

router.get('/:id', Authentication, Authorization('USER','MOD','ADMIN'), async function(req, res, next) {
  try{
    let item = await Product.findById(req.params.id).populate({path:'category', select:'name'});
    if(!item || item.isDeleted) return Response(res,404,false,'Not found')
    Response(res,200,true,item)
  }catch(err){
    Response(res,404,false,err)
  }
});

// create: MOD, ADMIN
router.post('/', Authentication, Authorization('MOD','ADMIN'), async function(req, res, next) {
  let newItem = new Product({
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
    category: req.body.category
  })
  await newItem.save();
  Response(res,201,true,newItem)
});

// update: MOD, ADMIN
router.put('/:id', Authentication, Authorization('MOD','ADMIN'), async function(req, res, next) {
  let item = await Product.findById(req.params.id);
  if(!item || item.isDeleted) return Response(res,404,false,'Not found')
  item.name = req.body.name?req.body.name:item.name;
  item.description = req.body.description?req.body.description:item.description;
  item.price = typeof req.body.price !== 'undefined'?req.body.price:item.price;
  item.category = req.body.category?req.body.category:item.category;
  await item.save();
  Response(res,200,true,item)
});

// delete: ADMIN
router.delete('/:id', Authentication, Authorization('ADMIN'), async function(req, res, next) {
  let item = await Product.findById(req.params.id);
  if(!item || item.isDeleted) return Response(res,404,false,'Not found')
  item.isDeleted = true;
  await item.save();
  Response(res,200,true,'deleted')
});

module.exports = router;
