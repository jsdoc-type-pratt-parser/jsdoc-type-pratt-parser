import type { ParsletFunction } from './Parslet.js'
import { Precedence } from '../Precedence.js'
import { assertResultIsNotReservedWord } from '../assertTypes.js'

export const leadingTypeOperatorParslet: ParsletFunction = (parser, precedence, left) => {
  const operator = parser.lexer.current.type
  if (left !== null || (operator !== '|' && operator !== '&')) {
    return null
  }

  // A union member can start with an intersection, but not another union.
  const level = operator === '|' ? Precedence.UNION : Precedence.INTERSECTION
  if (precedence >= level) {
    return null
  }

  const elements = []
  do {
    parser.consume(operator)
    elements.push(assertResultIsNotReservedWord(parser, parser.parseType(level)))
  } while (parser.lexer.current.type === operator)

  return {
    type: operator === '|' ? 'JsdocTypeUnion' : 'JsdocTypeIntersection',
    elements
  }
}
