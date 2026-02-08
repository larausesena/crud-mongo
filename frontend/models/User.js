// Modelo User para el frontend (estructura similar al backend)
export default class User {
  constructor({
    _id = '',
    username = '',
    email = '',
    password = '',
    role = 'auxiliar'
  } = {}) {
    this._id = _id;
    this.username = username;
    this.email = email;
    this.password = password;
    this.role = role;
  }
}
