
import { isPlainObject } from "./is-plan-object";

var Text = {
  /**
   * Check if a value implements the `Text` interface.
   */
  isText: function isText(value) {
    return isPlainObject(value) && typeof value.text === 'string';
  },
};

var SlateNode = {
  /**
   * Get the concatenated text string of a node's content.
   *
   * Note that this will not include spaces or line breaks between block nodes.
   * It is not a user-facing string, but a string for performing offset-related
   * computations for a node.
   */
  string: function string(node) {
    if (Text.isText(node)) {
      return node.text;
    } else {
      return node.children.map(SlateNode.string).join('');
    }
  }

};

export default SlateNode;