var express = require('express');
var router = express.Router();
let Category = require('../schemas/categories')
let { Response } = require('../utils/responseHandler')
let { Authentication, Authorization } = require('../utils/authHandler')

// view: USER, MOD, ADMIN
router.get('/', Authentication, Authorization('USER','MOD','ADMIN'), async function(req, res, next) {
  let items = await Category.find({isDeleted:false});
  Response(res,200,true,items)
});

router.get('/:id', Authentication, Authorization('USER','MOD','ADMIN'), async function(req, res, next) {
  try{
    let item = await Category.findById(req.params.id);
    if(!item || item.isDeleted) return Response(res,404,false,'Not found')
    Response(res,200,true,item)
  }catch(err){
    Response(res,404,false,err)
  }
});

// create: MOD, ADMIN
router.post('/', Authentication, Authorization('MOD','ADMIN'), async function(req, res, next) {
  let newItem = new Category({
    name: req.body.name,
    description: req.body.description
  })
  await newItem.save();
  Response(res,201,true,newItem)
});

// update: MOD, ADMIN
router.put('/:id', Authentication, Authorization('MOD','ADMIN'), async function(req, res, next) {
  let item = await Category.findById(req.params.id);
  if(!item || item.isDeleted) return Response(res,404,false,'Not found')
  item.name = req.body.name?req.body.name:item.name;
  item.description = req.body.description?req.body.description:item.description;
  await item.save();
  Response(res,200,true,item)
});

// delete: ADMIN
router.delete('/:id', Authentication, Authorization('ADMIN'), async function(req, res, next) {
  let item = await Category.findById(req.params.id);
  if(!item || item.isDeleted) return Response(res,404,false,'Not found')
  item.isDeleted = true;
  await item.save();
  Response(res,200,true,'deleted')
});

module.exports = router;
