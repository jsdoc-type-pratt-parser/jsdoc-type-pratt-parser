import type { ParsletFunction } from './Parslet.js'
import { Precedence } from '../Precedence.js'
// import { UnexpectedTypeError } from '../errors.js'
import { assertRootResult } from '../assertTypes.js'

export const conditionalParslet: ParsletFunction = (parser, precedence, left) => {
  // `extends` takes the whole union or intersection on its left, not only its last element
  const isElement = precedence === Precedence.UNION || precedence === Precedence.INTERSECTION
  // As in TypeScript, the `extends` operand can only be a conditional in parentheses
  const isExtendsOperand = parser.conditionalExtendsDepth === parser.bracketDepth

  const accept = left !== null && parser.lexer.current.type === 'extends' &&
    Precedence.INFIX > precedence && !isElement && !isExtendsOperand

  if (!accept) {
    return null
  }

  parser.consume('extends')

  const { conditionalExtendsDepth } = parser
  parser.conditionalExtendsDepth = parser.bracketDepth
  let extendsType
  try {
    extendsType = parser.parseType(Precedence.KEY_VALUE)
  } finally {
    parser.conditionalExtendsDepth = conditionalExtendsDepth
  }

  parser.consume('?')

  const trueType = parser.parseType(Precedence.KEY_VALUE)

  parser.consume(':')

  return {
    type: 'JsdocTypeConditional',
    checksType: assertRootResult(left),
    extendsType,
    trueType,
    falseType: parser.parseType(Precedence.KEY_VALUE)
  }
}
