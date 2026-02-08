// Modelo Category para el frontend (estructura similar al backend)
export default class Category {
  constructor({
    _id = '',
    name = '',
    description = ''
  } = {}) {
    this._id = _id;
    this.name = name;
    this.description = description;
  }
}
