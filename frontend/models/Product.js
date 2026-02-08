// Modelo Product para el frontend (estructura similar al backend)
export default class Product {
  constructor({
    _id = '',
    name = '',
    description = '',
    price = 0,
    stock = 0,
    category = '',
    subcategory = '',
    createdBy = '',
    images = []
  } = {}) {
    this._id = _id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.stock = stock;
    this.category = category;
    this.subcategory = subcategory;
    this.createdBy = createdBy;
    this.images = images;
  }
}
