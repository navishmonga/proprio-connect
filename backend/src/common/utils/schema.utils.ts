import { Types } from 'mongoose';

/**
 * Safely format MongoDB reference fields for JSON serialization.
 * If the reference is populated with a document, preserve the document fields,
 * attach `.id`, and provide a `.toString()` fallback returning the ID.
 * If unpopulated, return the clean ObjectId hex string.
 */
export function formatRef(val: any): any {
  if (!val) return null;

  // Already a string
  if (typeof val === 'string') {
    if (val === '[object Object]') return null;
    return val;
  }

  // Raw ObjectId instance (unpopulated)
  if (
    val instanceof Types.ObjectId ||
    (val.constructor && val.constructor.name === 'ObjectId') ||
    val._bsontype === 'ObjectID'
  ) {
    return val.toString();
  }

  // Populated document or plain object
  if (typeof val === 'object' && val !== null) {
    if (val._id) {
      val.id = String(val._id);
    }
    // Safeguard against unintentional string coercion turning into "[object Object]"
    val.toString = function () {
      return String(this.id || this._id || '');
    };
    return val;
  }

  return String(val);
}
