// Modelo Subcategory para el frontend (estructura similar al backend)
export default class Subcategory {
  constructor({
    _id = '',
    name = '',
    description = '',
    category = ''
  } = {}) {
    this._id = _id;
    this.name = name;
    this.description = description;
    this.category = category;
  }
}
